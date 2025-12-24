import {
  Tooltip,
  ActionIcon,
  Center,
  RingProgress,
  Stack,
  Table,
  Select,
  Pagination,
  Stepper,
  Group,
  Button,
  Loader,
} from "@mantine/core";
import { IconX, IconCheck } from "@tabler/icons-react";
import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { FileActionType, FileItemProps } from "../../../../data/files";

const ActiveFileItems: React.FC<FileItemProps> = ({
  dataSource,
  activeFilesItems,
  uploading,
  cancelFile,
  updateFileStatus,
  filesStorageStatus,
  overallProgress,
  handleCheckFilesStatus,
  uploadFilesInBulk,
}) => {
  // const [activeStep, setActiveStep] = useState(0);
  // console.log("activeStep----------", activeStep);
  // const nextStep = useCallback(() => {
  //   setActiveStep((current) => (current < 2 ? current + 1 : current));
  //   uploadFilesInBulk();
  // }, []);
  // const prevStep = useCallback(() => {
  //   setActiveStep((current) => (current > 0 ? current - 1 : current));
  // }, []);

  // const [activePage, setPage] = useState(1);
  // const itemsPerPage = 5;

  // const paginatedFiles = useMemo(
  //   () =>
  //     activeFilesItems.slice(
  //       (activePage - 1) * itemsPerPage,
  //       activePage * itemsPerPage
  //     ),
  //   [activeFilesItems, activePage, itemsPerPage]
  // );

  // const totalPages = useMemo(
  //   () => Math.ceil(activeFilesItems.length / itemsPerPage),
  //   [activeFilesItems.length, itemsPerPage]
  // );

  // const handlePageChange = useCallback((page: number) => {
  //   setPage(page);
  // }, []);

  // useEffect(() => {
  //   if (activePage > totalPages) {
  //     setPage(totalPages > 0 ? totalPages : 1);
  //   }
  // }, [activeFilesItems.length, totalPages, activePage]);

  return (
    <>
      {/* <Stepper
        active={activeStep}
        onStepClick={setActiveStep}
        allowNextStepsSelect={false}
      >
        <Stepper.Step
          label="First step"
          description="Check files status"
          className="py-4"
        >
          <div className="mb-4">
            <span className="text-sm font-medium">Total files: </span>
            <span className="text-cyan-500 font-medium">
              {activeFilesItems.length}
            </span>
          </div>
          <div className="h-[270px]">
            <Table highlightOnHover withTableBorder>
              <Table.Thead className="bg-[#2C2F36]">
                <Table.Tr>
                  <Table.Th className="w-3/12">File name</Table.Th>
                  <Table.Th className="w-1/12 ">Size</Table.Th>
                  {filesStorageStatus.files.length > 0 && (
                    <>
                      <Table.Th className="w-3/12 ">Status in Storage</Table.Th>
                      <Table.Th className="w-4/12 ">Action</Table.Th>
                    </>
                  )}

                  <Table.Th className="w-1/12 "></Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {paginatedFiles.map((item, index: number) => (
                  <Table.Tr key={item.id}>
                    <Table.Td className="">
                      <Tooltip
                        label={item.file.name}
                        position="top-start"
                        withArrow
                      >
                        <p>
                          {item.file.name.length > 50
                            ? item.file.name.slice(0, 50) + "..."
                            : item.file.name}
                        </p>
                      </Tooltip>
                    </Table.Td>
                    <Table.Td>
                      {item.file.size < 1024 * 1024
                        ? `${(item.file.size / 1024).toFixed(2)} KB`
                        : `${(item.file.size / (1024 * 1024)).toFixed(2)} MB`}
                    </Table.Td>

                    {filesStorageStatus.files.length > 0 && (
                      <>
                        <Table.Td className="">
                          {item.storageStatus === "default" ? (
                            <span className="text-white italic">Checking</span>
                          ) : item.storageStatus === "not_found" ? (
                            <span className="text-green-500 italic">
                              Not exists
                            </span>
                          ) : item.storageStatus === "already_exists" ? (
                            <span className="text-yellow-500 italic">
                              Already exists
                            </span>
                          ) : (
                            item.storageStatus
                          )}
                        </Table.Td>
                        <Table.Td className="">
                          {item.storageStatus === "already_exists" ? (
                            <Select
                              size="xs"
                              placeholder="Pick value"
                              data={[
                                { value: "skip", label: "Skip" },
                                { value: "overwrite", label: "Overwrite" },
                              ]}
                              onChange={(val) =>
                                updateFileStatus(item.id, val as FileActionType)
                              }
                              defaultValue="overwrite"
                              allowDeselect={false}
                              checkIconPosition="right"
                              className="w-40"
                            />
                          ) : (
                            <p className="text-gray-300 italic">
                              Ready to upload
                            </p>
                          )}
                        </Table.Td>
                      </>
                    )}

                    <Table.Td className="">
                      <div className="flex justify-center">
                        {filesStorageStatus.overallStatus !== "checking" ? (
                          <ActionIcon
                            size={30}
                            variant="light"
                            color="red"
                            onClick={() => cancelFile(item.id)}
                          >
                            <IconX size={14} />
                          </ActionIcon>
                        ) : (
                          <Loader color="blue" size={30} />
                        )}
                      </div>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </div>
          <div className="flex items-center justify-between">
            <Pagination
              size={"sm"}
              value={activePage}
              onChange={handlePageChange}
              total={totalPages}
            />
            <div className="flex items-center space-x-2">
              {filesStorageStatus.files.some(
                (f) => f.doc_status === "already_exists"
              ) ? (
                <div className="flex items-center space-x-2">
                  <p className="text-sm">Set all status:</p>
                  <Select
                    size="xs"
                    variant="filled"
                    chevronColor="white"
                    placeholder="Pick value"
                    data={[
                      { value: "skip", label: "Skip" },
                      { value: "overwrite", label: "Overwrite" },
                    ]}
                    onChange={(val) => {
                      alert(2);
                      // updateFileStatus(item.id, val as FileActionType)
                    }}
                    defaultValue="overwrite"
                    allowDeselect={false}
                    checkIconPosition="right"
                    className="w-28"
                    classNames={{
                      input:
                        "bg-green-700 border border-green-700 text-white font-bold",
                    }}
                  />
                </div>
              ) : (
                <>
                  {filesStorageStatus.overallStatus !== "checked" ? (
                    <Button
                      size="xs"
                      variant="filled"
                      disabled={
                        !dataSource ||
                        filesStorageStatus.overallStatus === "checking"
                      }
                      onClick={handleCheckFilesStatus}
                      className="bg-amber-600 hover:bg-amber-600 disabled:cursor-not-allowed disabled:text-white disabled:opacity-45"
                    >
                      {filesStorageStatus.overallStatus === "checking" && (
                        <Loader color="white" size={"xs"} className="mr-2" />
                      )}
                      Check files statuses
                    </Button>
                  ) : (
                    <Button
                      size="xs"
                      variant="outline"
                      disabled
                      className="border-green-700 text-green-600"
                    >
                      <Check color="green" size={18} className="mr-2" />
                      File statuses checked
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </Stepper.Step>
        <Stepper.Step label="Second step" description="Start Uploading files">
          {!uploading ? (
            <div className="mb-4">
              <span className="text-sm font-medium">Total files: </span>
              <span className="text-cyan-500 font-medium">
                {activeFilesItems.length}
              </span>
            </div>
          ) : (
            <>
              <div>|</div>
              <div>
                <span className="text-sm font-medium">Overall progress: </span>
                <span className="text-cyan-500 font-medium">
                  {overallProgress}%
                </span>
              </div>
            </>
          )}
          <Stack
            gap="xs"
            mt="sm"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 max-h-56 overflow-y-auto scroll-surface p-2"
          >
            {activeFilesItems.map((item) => (
              <div
                key={item.id}
                className="w-full flex items-center bg-[#111317] rounded-md px-2 py-2"
              >
                <Tooltip
                  label={item.file.name}
                  position="top-start"
                  withArrow
                  transitionProps={{ transition: "pop-bottom-right" }}
                >
                  <p className="flex-1 text-xs">
                    {item.file.name.length > 35
                      ? item.file.name.slice(0, 35) + "..."
                      : item.file.name}
                  </p>
                </Tooltip>

                {uploading ? (
                  <div>
                    {item.progress > 0 ? (
                      <RingProgress
                        size={30}
                        thickness={3}
                        sections={[
                          {
                            value: item.progress,
                            color: item.progress === 100 ? "teal" : "yellow",
                          },
                        ]}
                        label={
                          <Center>
                            <ActionIcon
                              color="teal"
                              variant="light"
                              radius="xl"
                            >
                              {item.progress === 100 ? (
                                <IconCheck size={12} />
                              ) : (
                                <span className="text-[8px]">
                                  {item.progress}%
                                </span>
                              )}
                            </ActionIcon>
                          </Center>
                        }
                      />
                    ) : item.status !== "processing" ? (
                      <ActionIcon
                        size={30}
                        variant="light"
                        color="red"
                        onClick={() => cancelFile(item.id)}
                      >
                        <IconX size={14} />
                      </ActionIcon>
                    ) : (
                      <RingProgress
                        size={30}
                        thickness={3}
                        sections={[{ value: 0, color: "gray" }]}
                      />
                    )}
                  </div>
                ) : (
                  <ActionIcon
                    size={30}
                    variant="light"
                    color="red"
                    onClick={() => cancelFile(item.id)}
                  >
                    <IconX size={14} />
                  </ActionIcon>
                )}
              </div>
            ))}
          </Stack>
        </Stepper.Step>
      </Stepper> */}

      {/* <Group justify="center" mt="xl">
        <Button
          variant="default"
          onClick={prevStep}
          disabled={uploading || activeStep === 0}
        >
          Back
        </Button>
        {activeStep !== 1 && (
          <Button
            onClick={nextStep}
            disabled={
              uploading ||
              filesStorageStatus.overallStatus === "checking" ||
              filesStorageStatus.overallStatus === "not_checked"
            }
          >
            Next step: Start upload
          </Button>
        )}
      </Group> */}
      <div className="py-2 space-y-4">
        {/* <div className="flex items-center space-x-2">
          <div>
            <span className="text-sm font-medium">Total files: </span>
            <span className="text-cyan-500 font-medium">
              {activeFilesItems.length}
            </span>
          </div>
        </div> */}

        {/* <Stack
          gap="xs"
          mt="sm"
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 max-h-56 overflow-y-auto scroll-surface p-2"
        >
          {activeFilesItems.map((item) => (
            <div
              key={item.id}
              className="w-full flex items-center bg-[#111317] rounded-md px-2 py-2"
            >
              <Tooltip
                label={item.file.name}
                position="top-start"
                withArrow
                transitionProps={{ transition: "pop-bottom-right" }}
              >
                <p className="flex-1 text-xs">
                  {item.file.name.length > 35
                    ? item.file.name.slice(0, 35) + "..."
                    : item.file.name}
                </p>
              </Tooltip>

              {uploading ? (
                <div>
                  {item.progress > 0 ? (
                    <RingProgress
                      size={30}
                      thickness={3}
                      sections={[
                        {
                          value: item.progress,
                          color: item.progress === 100 ? "teal" : "yellow",
                        },
                      ]}
                      label={
                        <Center>
                          <ActionIcon color="teal" variant="light" radius="xl">
                            {item.progress === 100 ? (
                              <IconCheck size={12} />
                            ) : (
                              <span className="text-[8px]">
                                {item.progress}%
                              </span>
                            )}
                          </ActionIcon>
                        </Center>
                      }
                    />
                  ) : item.status !== "processing" ? (
                    <ActionIcon
                      size={30}
                      variant="light"
                      color="red"
                      onClick={() => cancelFile(item.id)}
                    >
                      <IconX size={14} />
                    </ActionIcon>
                  ) : (
                    <RingProgress
                      size={30}
                      thickness={3}
                      sections={[{ value: 0, color: "gray" }]}
                    />
                  )}
                </div>
              ) : (
                <ActionIcon
                  size={30}
                  variant="light"
                  color="red"
                  onClick={() => cancelFile(item.id)}
                >
                  <IconX size={14} />
                </ActionIcon>
              )}
            </div>
          ))}
        </Stack> */}
      </div>
    </>
  );
};

export default memo(ActiveFileItems);
