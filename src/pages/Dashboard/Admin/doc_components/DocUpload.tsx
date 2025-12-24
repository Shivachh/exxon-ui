import { Box, Button, Group, Paper, Stepper, Modal } from "@mantine/core";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  addBatch,
  checkDocStatus,
  generateBulkSASUrl,
  getAllBatchStatuses,
  getBatches,
} from "../../../../services/fileService";
import { notifications, showNotification } from "@mantine/notifications";
import {
  BatchesData,
  DocSourceCategoryType,
  FileActionType,
  filesStorageStatusType,
  FileStatus,
  FileStorage,
  FileType,
  FileWithMeta,
  StorageStatus,
  UploadStatusItem,
} from "../../../../data/files";
import { useAuth } from "../../../../auth/useAuth";
import { uploadFile } from "../../../../utils/uploadUtils";

import { useDisclosure } from "@mantine/hooks";
import BatchesStatus from "./BatchesStatus";
import AddFiles from "./AddFiles";
import VerifyFiles from "./VerifyFiles";
import BeginUpload from "./BeginUpload";
import { useUnsavedChangesGuard } from "../../../../hooks/useUnsavedChangesGuard";

export default function DocUpload() {
  const { account } = useAuth();

  const [dataSource, setDataSource] = useState<FileType | null>(null);
  const [docSourceCategory, setDocSourceCategory] =
    useState<DocSourceCategoryType | null>(null);
  const [files, setFiles] = useState<FileWithMeta[]>([]);
  const [filesStorageStatus, setFilesStorageStatus] =
    useState<filesStorageStatusType>({
      overallStatus: "not_checked",
      files: [],
    });

  const filesRef = useRef<FileWithMeta[]>([]);
  const [batchStatus, setBatchStatus] = useState<
    "default" | "uploading" | "done"
  >("default");
  const [uploading, setUploading] = useState(false);
  const [batchesData, setBatchesData] = useState<BatchesData>({
    status: "not_checked",
    items: [],
  });

  const [activeStep, setActiveStep] = useState(0);
  const [opened, { open, close }] = useDisclosure(false);

  const nextStep = useCallback(() => {
    setActiveStep((current) => (current < 2 ? current + 1 : current));
  }, []);
  const prevStep = useCallback(() => {
    setActiveStep((current) => (current > 0 ? current - 1 : current));
  }, []);

  const activeFiles = useMemo(
    () =>
      files.filter((f) => f.status !== "cancelled" && f.status !== "skipped"),
    [files]
  );

  const handleCheckFilesStatus = useCallback(async () => {
    setFilesStorageStatus({
      overallStatus: "checking",
      files: [],
    });
    try {
      const payload = activeFiles.map<FileStorage>((item) => ({
        doc_name: item.file.name,
        doc_type: dataSource as FileType,
        doc_source_category: docSourceCategory as DocSourceCategoryType,
      }));

      const res = await checkDocStatus(payload);

      if (res.status !== "success") {
        setFilesStorageStatus({
          overallStatus: "failed",
          files: [],
        });

        showNotification({
          title: "Failed to check files statuses",
          message: "Please try again",
          color: "red",
        });

        return;
      }

      const updatedFiles = files.map((val) => {
        const match = res.data.find(
          (item: FileStorage & { status: StorageStatus }) =>
            val.file.name === item.doc_name
        );

        if (match) {
          return {
            ...val,
            storageStatus: match.doc_status,
            status:
              match.doc_status === "already_exists"
                ? ""
                : ("upload" as FileStatus),
          };
        }

        return val;
      });

      setFiles(updatedFiles);

      setFilesStorageStatus({
        overallStatus: "checked",
        files: res.data,
      });
    } catch (err) {
      console.error(`❌ Failed to check files statuses`, err);
    } finally {
    }
  }, [activeFiles, dataSource]);

  const uploadFilesInBulk = useCallback(async () => {
    setUploading(true);

    if (!files.length || !dataSource) return;
    if (dataSource === "PTG" && !docSourceCategory) return;

    try {
      let batch_id = uuidv4();
      setBatchStatus("uploading");

      const res = await generateBulkSASUrl();

      if (res.status !== "success") {
        setUploading(false);
        setBatchStatus("done");
        return;
      }
      const sasUrl: string = res.data.sasUrl;

      addBatch({
        batchId: batch_id,
        sourceType: dataSource,
        docSourceCategory: docSourceCategory,
        timestamp: Date.now(),
      });

      const concurrency = 5;
      const queue = files.filter(
        (f) => f.status !== "cancelled" && f.status !== "skipped"
      );

      const workers = Array.from({ length: concurrency }).map(async () => {
        while (queue.length > 0) {
          const fileItem = queue.shift();
          if (!fileItem) continue;

          const stillValid = filesRef.current.find(
            (f) =>
              f.id === fileItem.id &&
              f.status !== "cancelled" &&
              f.status !== "skipped"
          );

          if (!stillValid) {
            console.log(`⏩ Skipping cancelled file: ${fileItem.file.name}`);
            continue;
          }

          try {
            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileItem.id ? { ...f, status: "processing" } : f
              )
            );

            let metadata: {
              batch_id: string;
              user_id: string | "default_user";
              overwrite?: string;
            } = {
              batch_id: batch_id,
              user_id: account?.localAccountId || "default_user",
            };

            if (fileItem.status === "overwrite") {
              metadata = {
                ...metadata,
                overwrite: "true",
              };
            }

            await uploadFile(
              fileItem.file,
              sasUrl,
              batch_id,
              dataSource,
              docSourceCategory,
              metadata,
              (p) => {
                setFiles((prev) =>
                  prev.map((f) =>
                    f.id === fileItem.id ? { ...f, progress: p } : f
                  )
                );
              }
            );
            console.log(`🎉 Uploaded ${fileItem.file.name}`);
          } catch (err) {
            console.error(`❌ Failed ${fileItem.file.name}`, err);
          } finally {
          }
        }
      });

      await Promise.all(workers);
      console.log("🎯 All files uploaded");
    } catch (err) {
      console.error("❌ Failed to get SAS URL", err);
    } finally {
      setBatchStatus("done");
      // setBatchId("");
      setUploading(false);
    }
  }, [files, dataSource, account?.localAccountId]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const filesWithId = acceptedFiles.map<FileWithMeta>((file) => ({
        id: uuidv4(),
        file,
        status: "",
        storageStatus: "default",
        progress: 0,
      }));

      setFiles((prev) => {
        const existingKeys = new Set(
          prev
            .filter((f) => f.status !== "cancelled" && f.status !== "skipped")
            .map((f) => `${f.file.name}-${f.file.size}-${f.file.lastModified}`)
        );

        const newUniqueFiles = filesWithId.filter(
          (f) =>
            !existingKeys.has(
              `${f.file.name}-${f.file.size}-${f.file.lastModified}`
            )
        );

        return [...prev, ...newUniqueFiles];
      });
    },
    [files]
  );

  const cancelFile = useCallback((id: string) => {
    setFiles((prev) => {
      const updated = prev.map((f) =>
        f.id === id ? { ...f, status: "cancelled" as FileStatus } : f
      );

      const allCancelled = updated.every((f) => f.status === "cancelled");

      if (allCancelled) {
        setFilesStorageStatus((prev) =>
          prev.overallStatus !== "not_checked" || prev.files.length > 0
            ? { overallStatus: "not_checked", files: [] }
            : prev
        );

        setActiveStep(0);
        return [];
      }

      return updated;
    });
  }, []);

  const updateFileStatus = useCallback((id: string, action: FileActionType) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id
          ? {
              ...f,
              status:
                action === "skip"
                  ? "skipped"
                  : action === "overwrite"
                  ? "overwrite"
                  : "upload",
            }
          : f
      )
    );
  }, []);

  const overallProgress = useMemo(() => {
    if (!activeFiles.length) {
      return 0;
    }
    return Math.round(
      activeFiles.reduce((acc, file) => acc + (file.progress || 0), 0) /
        activeFiles.length
    );
  }, [activeFiles]);

  const resetAll = useCallback(() => {
    // setBatchId("");
    setDataSource(null);
    setDocSourceCategory(null);
    setFiles([]);
    setFilesStorageStatus({
      overallStatus: "not_checked",
      files: [],
    });
    setUploading(false);
    setActiveStep(0);
    // setPage(1);
    setBatchStatus("default");
  }, []);

  const fetchAllBatchStatuses = useCallback(async () => {
    setBatchesData({
      status: "checking",
      items: [],
    });

    const batchIds = getBatches();

    if (!batchIds.length) {
      setBatchesData({
        status: "checked",
        items: [],
      });
      return;
    }

    try {
      const payload = batchIds.map((val) => val.batchId);
      const res = await getAllBatchStatuses(payload);

      if (res.status !== "success") {
        setBatchesData({
          status: "failed",
          items: [],
        });

        // showNotification({
        //   title: "Failed to check all batch statuses",
        //   message: "Please try again",
        //   color: "red",
        // });

        return;
      }

      setBatchesData({
        status: "checked",
        items: res.data.map((item: any) => {
          const match = batchIds.find((b) => b.batchId === item.batch_id);
          return {
            ...item,
            timestamp: match?.timestamp ?? null,
          };
        }),
      });
    } catch (err) {
      console.error(`❌ Failed to check all batch statuses`, err);
    }
  }, []);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    if (!activeFiles.length) {
      setActiveStep(0);
      // setFiles([]);
      setFilesStorageStatus({
        overallStatus: "not_checked",
        files: [],
      });
    }
  }, [activeFiles]);

  useEffect(() => {
    fetchAllBatchStatuses();
  }, [fetchAllBatchStatuses]);

  const blocker = useUnsavedChangesGuard(
    files.length !== 0 && overallProgress !== 100
  );

  useEffect(() => {
    if (blocker.state === "blocked") {
      open();
    }
  }, [blocker.state]);

  return (
    <div>
      <Box
        px="lg"
        py="xl"
        c="white"
        style={{ minHeight: "100%", overflowY: "auto" }}
      >
        <Paper
          withBorder
          shadow="md"
          p="lg"
          mb="lg"
          className="bg-[#1A1B1E] rounded-lg"
        >
          <Stepper
            active={activeStep}
            onStepClick={setActiveStep}
            allowNextStepsSelect={false}
          >
            <Stepper.Step
              label="First step"
              description="Add Files"
              className="py-4"
            >
              <AddFiles
                dataSource={dataSource}
                setDataSource={setDataSource}
                docSourceCategory={docSourceCategory}
                setDocSourceCategory={setDocSourceCategory}
                onDrop={onDrop}
                activeFiles={activeFiles}
                setFiles={setFiles}
                cancelFile={cancelFile}
              />
            </Stepper.Step>
            <Stepper.Step label="Second step" description="Verify Files">
              <VerifyFiles
                activeFiles={activeFiles}
                dataSource={dataSource}
                docSourceCategory={docSourceCategory}
                filesStorageStatus={filesStorageStatus}
                updateFileStatus={updateFileStatus}
                handleCheckFilesStatus={handleCheckFilesStatus}
                setFiles={setFiles}
                cancelFile={cancelFile}
              />
            </Stepper.Step>
            <Stepper.Step label="Third step" description="Begin Upload">
              <BeginUpload
                activeFiles={activeFiles}
                overallProgress={overallProgress}
                cancelFile={cancelFile}
              />
            </Stepper.Step>
          </Stepper>
          <Group justify="center" mt="xl">
            {batchStatus !== "done" && (
              <Button
                variant="default"
                onClick={prevStep}
                disabled={activeStep === 0 || uploading}
              >
                Back
              </Button>
            )}

            {activeStep <= 1 && (
              <Button
                onClick={() => {
                  nextStep();

                  if (activeStep === 0) {
                    handleCheckFilesStatus();
                  } else if (activeStep === 1) {
                    uploadFilesInBulk();
                  }
                }}
                disabled={
                  (activeStep === 0 &&
                    (!dataSource ||
                      !activeFiles ||
                      activeFiles.length === 0)) ||
                  (activeStep === 1 &&
                    (filesStorageStatus.overallStatus !== "checked" ||
                      !activeFiles.every(
                        (f) => f.status === "upload" || f.status === "overwrite"
                      )))
                }
              >
                Next step: {activeStep === 0 ? "Verify Files" : "Begin Upload"}
              </Button>
            )}
            {activeStep === 2 && (
              <Button disabled={uploading} onClick={resetAll}>
                Finish & Upload More
              </Button>
            )}
          </Group>
        </Paper>
        <Paper
          withBorder
          shadow="md"
          p="lg"
          mb="lg"
          className="bg-[#1A1B1E] rounded-lg"
        >
          <BatchesStatus
            fetchAllBatchStatuses={fetchAllBatchStatuses}
            batchesData={batchesData}
          />
        </Paper>
        <Modal opened={opened} onClose={close} title="Warning!" centered>
          <p>
            You have files in progress. If you leave or refresh, your progress
            will be lost.
          </p>
          <div className="flex justify-end mt-4 space-x-2">
            <Button
              onClick={() => {
                blocker.state === "blocked" && blocker.reset();
                close();
              }}
            >
              Stay
            </Button>
            <Button
              color="red"
              onClick={() => blocker.state === "blocked" && blocker.proceed()}
            >
              Leave
            </Button>
          </div>
        </Modal>
      </Box>
    </div>
  );
}
