import {
  ActionIcon,
  Button,
  Loader,
  Pagination,
  Table,
  Tooltip,
} from "@mantine/core";
import { Check, CircleX, RefreshCcw, RefreshCcwDot, X } from "lucide-react";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { FileActionType, VerifyFilesProps } from "../../../../data/files";
import { IconX } from "@tabler/icons-react";

const VerifyFiles: React.FC<VerifyFilesProps> = ({
  activeFiles,
  dataSource,
  docSourceCategory,
  filesStorageStatus,
  updateFileStatus,
  handleCheckFilesStatus,
  setFiles,
  cancelFile,
}) => {
  const [activePage, setPage] = useState(1);

  const itemsPerPage = 5;

  const paginatedFiles = useMemo(
    () =>
      activeFiles.slice(
        (activePage - 1) * itemsPerPage,
        activePage * itemsPerPage
      ),
    [activeFiles, activePage, itemsPerPage]
  );

  const totalPages = useMemo(
    () => Math.ceil(activeFiles.length / itemsPerPage),
    [activeFiles.length, itemsPerPage]
  );

  const handlePageChange = useCallback((page: number) => {
    setPage(page);
  }, []);

  useEffect(() => {
    if (activePage > totalPages) {
      setPage(totalPages > 0 ? totalPages : 1);
    }
  }, [activeFiles.length, totalPages, activePage]);

  return (
    <div className="py-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="">
          <span className="text-sm font-medium">Total files: </span>
          <span className="text-cyan-500 font-medium">
            {activeFiles.length}
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex-1 flex justify-center items-center space-x-2 text-sm">
            <span className="text-gray-400 whitespace-nowrap">
              Selected data source type:
            </span>
            <span className="font-medium">{dataSource}</span>
          </div>
          <div>|</div>
          <div className="flex-1 flex justify-center items-center space-x-2 text-sm">
            <span className="text-gray-400 whitespace-nowrap">
              Selected source category:
            </span>
            <span className="font-medium">{docSourceCategory}</span>
          </div>
        </div>
        <div className="flex justify-end">
          {filesStorageStatus.overallStatus === "checked" ? (
            <Button
              size="xs"
              variant="default"
              disabled
              className="text-green-600 bg-transparent"
            >
              <Check size={18} className="mr-2" />
              File statuses checked
            </Button>
          ) : filesStorageStatus.overallStatus === "failed" ? (
            <Button
              size="xs"
              variant="outline"
              className="border border-green-800/40 text-white bg-green-600 hover:bg-green-600/50 hover:text-white cursor-pointer"
              onClick={handleCheckFilesStatus}
            >
              <RefreshCcw size={16} className="mr-2" />
              Re-check file statuses
            </Button>
          ) : (
            <></>
          )}
        </div>
      </div>
      <div className="max-h-[400px]">
        <Table withTableBorder>
          <Table.Thead className="bg-[#2C2F36]">
            <Table.Tr>
              <Table.Th className="w-3/12">File name</Table.Th>
              <Table.Th className="w-1/12">Size</Table.Th>
              {filesStorageStatus.files.length > 0 && (
                <>
                  <Table.Th className="w-3/12 text-center">
                    Status in Storage
                  </Table.Th>
                  <Table.Th className="w-4/12 text-center">Action</Table.Th>
                </>
              )}

              <Table.Th className="w-1/12"></Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {paginatedFiles.map((item, index: number) => (
              <Table.Tr key={item.id} className="hover:bg-gray-800">
                <Table.Td>
                  <Tooltip
                    label={item.file.name}
                    position="top-start"
                    withArrow
                    classNames={{
                      tooltip: "max-w-[600px] text-wrap break-all",
                    }}
                  >
                    <p className="text-xs">
                      {item.file.name.length > 25
                        ? item.file.name.slice(0, 25) + ".."
                        : item.file.name}
                    </p>
                  </Tooltip>
                </Table.Td>
                <Table.Td className="text-xs text-nowrap">
                  {item.file.size < 1024 * 1024
                    ? `${(item.file.size / 1024).toFixed(2)} KB`
                    : `${(item.file.size / (1024 * 1024)).toFixed(2)} MB`}
                </Table.Td>

                {filesStorageStatus.files.length > 0 && (
                  <>
                    <Table.Td className="flex justify-center">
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
                      <div className="flex justify-center">
                        {item.storageStatus === "already_exists" &&
                        !["upload", "overwrite"].includes(item.status) ? (
                          <>
                            <div className="flex items-center space-x-1">
                              <Button
                                size="compact-xs"
                                variant="outline"
                                className="text-red-400 border-0 hover:bg-red-500/10 hover:text-red-400 hover:border hover:border-red-500/40 cursor-pointer"
                                onClick={() => {
                                  updateFileStatus(
                                    item.id,
                                    "skip" as FileActionType
                                  );
                                }}
                              >
                                <CircleX size={12} className="mr-1" />
                                Skip
                              </Button>
                              <p>|</p>
                              <Button
                                size="compact-xs"
                                variant="outline"
                                className="text-blue-400 border-0 hover:bg-blue-500/10 hover:text-blue-400 hover:border hover:border-blue-500/40 cursor-pointer"
                                onClick={() => {
                                  updateFileStatus(
                                    item.id,
                                    "overwrite" as FileActionType
                                  );
                                }}
                              >
                                <RefreshCcwDot size={12} className="mr-1" />
                                Overwrite
                              </Button>
                            </div>
                          </>
                        ) : (
                          <p className="text-gray-300 text-sm italic">
                            Ready to upload
                          </p>
                        )}
                      </div>
                    </Table.Td>
                  </>
                )}

                <Table.Td className="">
                  <div className="flex justify-center">
                    {filesStorageStatus.overallStatus === "checking" ? (
                      <Loader color="blue" size={20} />
                    ) : (
                      <ActionIcon
                        size={20}
                        variant="light"
                        color="red"
                        onClick={() => cancelFile(item.id)}
                      >
                        <IconX size={14} />
                      </ActionIcon>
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
          {filesStorageStatus.overallStatus === "checked" &&
          activeFiles.some((f) => f.status === "") ? (
            <div className="flex items-center space-x-2">
              <Button
                size="xs"
                variant="outline"
                className="border border-red-800/40 text-white bg-red-800/30 hover:bg-transparent hover:text-red-800 cursor-pointer"
                onClick={() => {
                  setFiles([]);
                }}
              >
                <X size={16} className="mr-2" />
                Skip All
              </Button>
              <Button
                size="xs"
                variant="outline"
                className="border border-amber-600 text-white bg-amber-600 hover:bg-transparent hover:text-amber-600 cursor-pointer"
                onClick={() => {
                  for (let file of activeFiles) {
                    updateFileStatus(file.id, "overwrite" as FileActionType);
                  }
                }}
              >
                <RefreshCcwDot size={12} className="mr-2" />
                Overwrite All
              </Button>
            </div>
          ) : (
            <></>
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(VerifyFiles);
