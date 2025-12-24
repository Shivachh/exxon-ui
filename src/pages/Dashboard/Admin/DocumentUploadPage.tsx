import {
  Box,
  Button,
  Group,
  Paper,
  Select,
  Table,
  Text,
  ActionIcon,
  Progress,
  Modal,
  ScrollArea,
} from "@mantine/core";
import {
  IconUpload,
  IconX,
  IconTrash,
  IconPlayerStop,
  IconRefresh,
  IconAlertCircle,
} from "@tabler/icons-react";
import { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { Dropzone, MIME_TYPES } from "@mantine/dropzone";
import {
  uploadDocuments,
  deleteDocument,
  fetchDocuments,
} from "../../../services/fileService";
import { notifications } from "@mantine/notifications";

type UploadFile = {
  file: File;
  progress: number;
  status: "Pending" | "In Progress" | "Uploaded" | "Already Exists" | "Failed" | "Cancelled";
  controller?: AbortController;
};

export default function AdminUploadDocument() {
  const [dataSource, setDataSource] = useState<string | null>(null);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [batchId, setBatchId] = useState<string>(() => uuidv4());
  const [duplicateFile, setDuplicateFile] = useState<UploadFile | null>(null);

  const handleDrop = (accepted: File[]) => {
    const newFiles = accepted.map((f) => ({
      file: f,
      progress: 0,
      status: "Pending" as const,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const getStatusColor = (status: UploadFile["status"]) => {
    switch (status) {
      case "Failed": return "red";
      case "Uploaded": return "green";
      case "Already Exists": return "yellow";
      case "Cancelled": return "gray";
      default: return "blue";
    }
  };

  const loadUploadedFiles = async () => {
    if (!dataSource) return;
    try {
      const res = await fetchDocuments(dataSource as "GP" | "DP" | "JEP", 1, 50);
      if (res?.data?.items) {
        const backendDocs = res.data.items.map((doc: any) => ({
          file: { name: doc.doc_name } as File,
          progress: 100,
          status: "Uploaded" as const,
        }));
        setFiles((prev) => {
          const localQueue = prev.filter((f) => f.status !== "Uploaded" && f.status !== "Already Exists");
          return [...backendDocs, ...localQueue];
        });
      }
    } catch (err: any) {
      console.error("Failed to fetch uploaded docs:", err.message);
    }
  };

  useEffect(() => {
    loadUploadedFiles();
  }, [dataSource]);

  const startUpload = async (f: UploadFile) => {
    if (!dataSource) return;
    const controller = new AbortController();
    f.controller = controller;
    const newBatchId = uuidv4();
    setBatchId(newBatchId);
    setFiles((prev) => prev.map((x) =>
      x.file.name === f.file.name ? { ...x, status: "In Progress" } : x
    ));

    try {
      const res = await uploadDocuments([f.file], newBatchId, dataSource, {
        signal: controller.signal,
        onUploadProgress: (pct) => {
          setFiles((prev) => prev.map((x) =>
            x.file.name === f.file.name ? { ...x, progress: pct } : x
          ));
        },
      });

      if (res?.status === "already_exists") {
        setDuplicateFile(f);
        setFiles((prev) => prev.map((x) =>
          x.file.name === f.file.name ? { ...x, status: "Already Exists" } : x
        ));
        return;
      }

      setFiles((prev) => prev.map((x) =>
        x.file.name === f.file.name ? { ...x, status: "Uploaded", progress: 100 } : x
      ));

      window.dispatchEvent(new CustomEvent("documentsUpdated"));
    } catch (err: any) {
      if (err.name === "AbortError") {
        setFiles((prev) => prev.map((x) =>
          x.file.name === f.file.name ? { ...x, status: "Cancelled" } : x
        ));
      } else {
        setFiles((prev) => prev.map((x) =>
          x.file.name === f.file.name ? { ...x, status: "Failed" } : x
        ));
        notifications.show({
          title: "Upload failed",
          message: err.message,
          color: "red",
        });
      }
    }
  };

  const handleDelete = async (f: UploadFile) => {
    if (["Pending", "In Progress", "Failed", "Cancelled"].includes(f.status)) {
      setFiles((prev) => prev.filter((x) => x.file.name !== f.file.name));
      notifications.show({
        title: "Removed",
        message: `${f.file.name} removed from the list`,
        color: "blue",
      });
      return;
    }
    if (!dataSource) return;
    try {
      await deleteDocument(f.file.name, dataSource);
      setFiles((prev) => prev.filter((x) => x.file.name !== f.file.name));
      notifications.show({
        title: "Deleted",
        message: `${f.file.name} deleted successfully`,
        color: "green",
      });
      window.dispatchEvent(new CustomEvent("documentsUpdated"));
    } catch (err: any) {
      notifications.show({
        title: "Delete failed",
        message: err.message,
        color: "red",
      });
    }
  };

  const cancelUpload = (f: UploadFile) => f.controller?.abort();
  const cancelAll = () => files.forEach((f) => f.controller?.abort());

  const confirmDuplicateAction = async (f: UploadFile, mode: "overwrite" | "new") => {
    setDuplicateFile(null);
    try {
      await uploadDocuments([f.file], batchId, dataSource!, {
        overwrite: mode === "overwrite",
        newVersion: mode === "new",
      });
      setFiles((prev) => prev.map((x) =>
        x.file.name === f.file.name ? { ...x, status: "Uploaded", progress: 100 } : x
      ));
      window.dispatchEvent(new CustomEvent("documentsUpdated"));
    } catch (err: any) {
      notifications.show({ title: "Upload failed", message: err.message, color: "red" });
    }
  };

  return (
    <Box px="lg" py="xl" c="white" style={{ minHeight: "100%", overflowY: "auto" }}>
      <Paper withBorder shadow="md" p="lg" mb="lg" style={{ backgroundColor: "#1A1B1E", borderRadius: 8 }}>
        <Select
          data={[
            { value: "JEP", label: "Joint Execution Procedures (JEP)" },
            { value: "GP", label: "Global Practices (GP)" },
            { value: "DP", label: "Design Practices (DP)" },
          ]}
          label="Select Data Source Type"
          description="Choose where the documents will be stored"
          placeholder="Select a source"
          value={dataSource}
          onChange={setDataSource}
          styles={{
            label: { color: "white", fontWeight: 500 },
            description: { color: "gray", fontSize: "0.85rem" },
            input: { backgroundColor: "#111317", color: "white" },
            dropdown: { backgroundColor: "#1A1B1E", color: "white" },
          }}
          clearable
        />
        {!dataSource && (
          <Group mt="sm" gap="xs">
            <IconAlertCircle size={16} color="red" />
            <Text size="sm" c="red.4">Please select a document type to enable uploads.</Text>
          </Group>
        )}
      </Paper>

      <Paper withBorder shadow="md" p="xl" bg="#1A1B1E">
        <Dropzone onDrop={handleDrop} maxSize={100 * 1024 * 1024} accept={[MIME_TYPES.pdf]} multiple>
          <Group justify="center" align="center" style={{ minHeight: 120 }}>
            <IconUpload size={36} />
            <Text size="sm">Drag & Drop PDFs or click to select</Text>
          </Group>
        </Dropzone>

        {/* ✅ Scroll only the file list table */}
        <ScrollArea style={{ maxHeight: 400 }}>
          <Table withTableBorder highlightOnHover verticalSpacing="sm" horizontalSpacing="md"
            style={{ fontSize: "14px", color: "white", backgroundColor: "#1A1B1E", marginTop: "20px" }}>
            <Table.Thead bg="#2C2F36">
              <Table.Tr>
                <Table.Th c="#f1f5f9" style={{ width: "35%" }}>File</Table.Th>
                <Table.Th c="#f1f5f9" style={{ width: "25%" }}>Progress</Table.Th>
                <Table.Th c="#f1f5f9" style={{ width: "20%" }}>Status</Table.Th>
                <Table.Th c="#f1f5f9" style={{ width: "20%", textAlign: "right" }}>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {files.length === 0 ? (
                <Table.Tr>
                  <Table.Td colSpan={4} style={{ textAlign: "center", padding: "16px" }}>
                    <Text size="sm" c="dimmed">No files yet</Text>
                  </Table.Td>
                </Table.Tr>
              ) : (
                files.map((f, i) => (
                  <Table.Tr key={i} bg="#111317">
                    <Table.Td style={{ width: "35%" }}>{f.file.name}</Table.Td>
                    <Table.Td style={{ width: "25%" }}>
                      <Progress value={f.progress} size="sm" radius="xl" color={getStatusColor(f.status)} />
                    </Table.Td>
                    <Table.Td style={{ width: "20%" }}>
                      <Text size="sm" fw={500} c={`${getStatusColor(f.status)}.5`}>
                        {f.status}
                      </Text>
                    </Table.Td>
                    <Table.Td style={{ width: "20%" }}>
                      <Group gap="xs" justify="flex-end">
                        <ActionIcon variant="subtle" color="red" onClick={() => handleDelete(f)}>
                          <IconTrash size={16} />
                        </ActionIcon>
                        {f.status === "Failed" && (
                          <ActionIcon variant="subtle" color="yellow" onClick={() => startUpload(f)}>
                            <IconRefresh size={16} />
                          </ActionIcon>
                        )}
                        {f.status === "In Progress" && (
                          <ActionIcon variant="subtle" color="red" onClick={() => cancelUpload(f)}>
                            <IconPlayerStop size={16} />
                          </ActionIcon>
                        )}
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))
              )}
            </Table.Tbody>
          </Table>
        </ScrollArea>

        {files.length > 0 && (
          <Box mt="lg" style={{ borderTop: "1px solid #2C2F36", padding: "0.75rem 1rem" }}>
            <Group justify="flex-end" gap="sm">
              <Button
                leftSection={<IconUpload size={14} />}
                color="blue"
                size="sm"
                onClick={() => files.forEach((f) => f.status === "Pending" && startUpload(f))}
                disabled={!dataSource || files.every((f) => f.status !== "Pending")}
              >
                Start Upload
              </Button>
              <Button leftSection={<IconX size={14} />} color="red" size="sm" onClick={cancelAll}>
                Cancel All
              </Button>
            </Group>
          </Box>
        )}
      </Paper>

      <Modal opened={!!duplicateFile} onClose={() => setDuplicateFile(null)} title="Duplicate file detected">
        <Text>
          File <strong>{duplicateFile?.file.name}</strong> already exists. Do you want to overwrite it or create a new version?
        </Text>
        <Group mt="md">
          <Button onClick={() => confirmDuplicateAction(duplicateFile!, "overwrite")}>Overwrite</Button>
          <Button variant="outline" onClick={() => confirmDuplicateAction(duplicateFile!, "new")}>New Version</Button>
        </Group>
      </Modal>
    </Box>
  );
}
