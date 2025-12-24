import { ActionIcon, Loader, Table, Tooltip } from "@mantine/core";
import { RotateCw, X } from "lucide-react";
import moment from "moment-timezone";
import React, { memo } from "react";
import { BatchStatusPropsType } from "../../../../data/files";

const BatchesStatus: React.FC<BatchStatusPropsType> = ({
  fetchAllBatchStatuses,
  batchesData,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <p className="text-lg font-medium text-white">All Batches status</p>
        <Tooltip
          label={"Refresh"}
          position="top-start"
          withArrow
          transitionProps={{ transition: "pop-bottom-right" }}
        >
          <ActionIcon
            size={30}
            variant="light"
            color="blue"
            onClick={fetchAllBatchStatuses}
          >
            <RotateCw size={14} />
          </ActionIcon>
        </Tooltip>
      </div>
      <div className="h-[240px] overflow-y-auto scroll-surface">
        <Table withTableBorder stickyHeader>
          <Table.Thead className="bg-[#2C2F36]">
            <Table.Tr>
              <Table.Th className="w-4/12 ">Batch Name</Table.Th>
              {/* <Table.Th className="w-3/12 ">Batch Id</Table.Th> */}
              <Table.Th className="w-1/12 ">Type</Table.Th>
              <Table.Th className="w-4/12 ">Status</Table.Th>
              <Table.Th className="w-3/12  text-right">Initiated on</Table.Th>
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {batchesData.status === "not_checked" ? (
              <Table.Tr>
                <Table.Td
                  colSpan={5}
                  // style={{ textAlign: "center", padding: "16px" }}
                >
                  <div className="w-full flex flex-col justify-center items-center space-y-2 py-2">
                    <p>No status fetched yet.</p>
                    <ActionIcon
                      size={30}
                      variant="light"
                      color="blue"
                      onClick={fetchAllBatchStatuses}
                    >
                      <RotateCw size={14} />
                    </ActionIcon>
                  </div>
                </Table.Td>
              </Table.Tr>
            ) : ["checking", "failed"].includes(batchesData.status) ? (
              <Table.Tr>
                <Table.Td
                  colSpan={5}
                  // style={{ textAlign: "center", padding: "16px" }}
                >
                  <div className="w-full flex items-center justify-center space-x-2 h-20 py-2">
                    {batchesData.status === "checking" ? (
                      <>
                        <Loader color="blue" size={20} />
                        <p className="italic">Fetching status...</p>
                      </>
                    ) : (
                      <>
                        <X size={16} className="mr-1 text-red-400" />
                        <p className="italic">Failed to check status</p>
                      </>
                    )}
                  </div>
                </Table.Td>
              </Table.Tr>
            ) : (
              <>
                {batchesData.items.map((item, index) => (
                  <Table.Tr key={index} className="hover:bg-gray-800">
                    <Table.Td className="text-gray-300 text-xs ">
                      Batch-{item.doc_type}-{" "}
                      {item.timestamp
                        ? moment
                            .tz(item.timestamp, moment.tz.guess())
                            .format("hh:mm A")
                        : "-"}
                    </Table.Td>
                    {/* <Table.Td className="text-gray-300 text-xs">
                      {item.batch_id}
                    </Table.Td> */}
                    {!item.error ? (
                      <>
                        <Table.Td>{item.doc_type}</Table.Td>

                        <Table.Td>
                          <div className="flex space-x-4">
                            {Object.entries(item.statuses || {}).map(
                              ([status, count]) => (
                                <span
                                  key={status}
                                  className={
                                    status === "success"
                                      ? "text-green-400"
                                      : status === "started"
                                      ? "text-blue-400"
                                      : status === "failed"
                                      ? "text-red-400"
                                      : status === "pending"
                                      ? "text-yellow-400"
                                      : "text-gray-400"
                                  }
                                >
                                  {status}: {count}
                                </span>
                              )
                            )}
                          </div>
                        </Table.Td>
                      </>
                    ) : (
                      <>
                        <Table.Td
                          colSpan={2}
                          style={{
                            textAlign: "center",
                            padding: "16px",
                          }}
                          className=""
                        >
                          <span className="italic text-red-400">
                            Failed to fetch
                          </span>
                        </Table.Td>
                      </>
                    )}

                    <Table.Td className="text-right text-xs text-gray-300 ">
                      {item.timestamp
                        ? moment
                            .tz(item.timestamp, moment.tz.guess())
                            .format("YYYY-MM-DD hh:mm A z")
                        : "-"}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </>
            )}
          </Table.Tbody>
        </Table>
      </div>
    </div>
  );
};

export default memo(BatchesStatus);
