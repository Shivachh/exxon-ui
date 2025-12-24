import { useEffect, useMemo, useRef, useState } from "react";
import {
  Radio,
  TextInput,
  Table,
  ScrollArea,
  Paper,
  Title,
  Grid,
  rem,
  Box,
  Button,
  Text,
  Group,
  ActionIcon,
  Overlay,
  Loader,
  Checkbox,
  Modal,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { IconSearch, IconRefresh } from "@tabler/icons-react";
import { Trash, X } from "lucide-react";
import {
  deleteDocument,
  fetchDocuments,
  getAllDocTypeCounts,
} from "../../../services/fileService";
import { showNotification } from "@mantine/notifications";
import { useDebounce } from "../../../hooks/useDebounce";
import { getUserDetails } from "../../../services/userService";
import { useDisclosure } from "@mantine/hooks";
import { useCallback } from "react";
import {
  dataSourceOptions,
  FILE_TYPE_META,
  type deleteDocPropsType,
  type DocumentItem,
  type FileType,
} from "../../../data/files";
import type { User } from "../../../data/user";
import ConfirmDeleteModal from "../../../components/common/ConfirmDeleteModal";
import { generateSasUrl } from "../../../services/chatService";

export default function AdminViewDocuments() {
  const [opened, { open, close }] = useDisclosure(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [filters, setFilters] = useState({
    source: "GP" as FileType,
    search: "",
    dateRange: {
      startDate: null as string | null,
      endDate: null as string | null,
    },
  });

  const [pagination, setPagination] = useState({
    current: 1,
    limit: 10,
    total: 1,
    continuationToken: null as Record<string, any> | null,
  });

  const [docs, setDocs] = useState<{ count: number; data: DocumentItem[] }>({
    count: 0,
    data: [],
  });
  const [selectedRows, setSelectedRows] = useState<{
    status: "default" | "done";
    data: deleteDocPropsType[];
  }>({ status: "default", data: [] });
  const [meta, setMeta] = useState({
    loading: false,
    lastUpdated: null as string | null,
    totalBySource: {} as Record<FileType, number>,
  });
  const [userData, setUserdata] = useState<{
    status: "loading" | "loaded";
    data: User | null;
  }>({ status: "loading", data: null });
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 500);
  const debouncedDateRange = useDebounce(filters.dateRange, 500);

  const today = useMemo(() => new Date(), []);
  const isAdmin = useMemo(() => userData.data?.role === "admin", [userData]);

  // const dataSources = useMemo(
  //   () => [
  //     { label: "Global Practices (GP)", value: "GP" as FileType },
  //     { label: "Design Practices (DP)", value: "DP" as FileType },
  //     { label: "Joint Execution Procedures (JEP)", value: "JEP" as FileType },
  //   ],
  //   []
  // );

  useEffect(() => {
    (async () => {
      const res = await getUserDetails();
      if (res.status === "success")
        setUserdata({ status: "loaded", data: res.data });
    })();
  }, []);

  const loadAllDocTypeCounts = async () => {
    try {
      const res = await getAllDocTypeCounts();
      if (res.status === "success") {
        setMeta((prev) => ({
          ...prev,
          totalBySource: Object.fromEntries(
            (Object.keys(FILE_TYPE_META) as FileType[]).map((key) => [
              key,
              res.data[key] ?? 0,
            ])
          ) as Record<FileType, number>,
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadDocuments = async (page = 1) => {
    if (!filters.source) return;
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setMeta((p) => ({ ...p, loading: true }));
    try {
      const res = await fetchDocuments(
        filters.source,
        page,
        pagination.limit,
        page > 1 ? pagination.continuationToken : null,
        debouncedSearch,
        debouncedDateRange.startDate,
        debouncedDateRange.endDate,
        { signal: controller.signal }
      );

      if (res && res.data) {
        const data = res.data;
        setDocs({ count: data.total_items, data: data.items });
        setPagination((prev) => ({
          ...prev,
          current: data.current_page ?? page,
          continuationToken: data.continuation_token ?? null,
          total: data.total_pages ?? 1,
        }));
        setMeta((p) => ({
          ...p,
          lastUpdated: new Date().toLocaleTimeString(),
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMeta((p) => ({ ...p, loading: false }));
      setSelectedRows({ status: "default", data: [] });
    }
  };

  const refreshDocuments = async () => {
    await Promise.all([loadDocuments(1), loadAllDocTypeCounts()]);
    showNotification({
      title: "Documents refreshed",
      message: "The document list has been updated.",
      color: "blue",
    });
  };

  //data?: deleteDocPropsType[]
  const handleDeleteDocs = async () => {
    setMeta((p) => ({ ...p, loading: true }));

    try {
      // let payload = [];
      // if (data) {
      //   payload = data;
      // } else {
      //   payload = selectedRows.data;
      // }
      const res = await deleteDocument(selectedRows.data, filters.source);
      if (res.status !== "success") {
        showNotification({
          title: "Error",
          message: "Please try again!",
          color: "red",
        });
        return;
      }

      // const updatedData = selectedRows.data.map((item) => {
      //   const match = res.data.find((r: any) => r.id === item.id);
      //   return { ...item, deleted: match?.deleted };
      // });

      setSelectedRows({ status: "done", data: res.data });

      const updatedDocs = docs.data.filter(
        (doc) =>
          !res.data.some(
            (del: deleteDocPropsType) =>
              del.id === doc.id && del.deleted === true
          )
      );

      setDocs({
        count: updatedDocs.length,
        data: updatedDocs,
      });

      open();

      loadAllDocTypeCounts();
    } catch (err) {
      console.error(err);
    } finally {
      setMeta((p) => ({ ...p, loading: false }));
    }
  };

  useEffect(() => {
    setPagination((p) => ({ ...p, current: 1, continuationToken: null }));
    loadDocuments(1);
  }, [filters.source, debouncedSearch, debouncedDateRange]);

  useEffect(() => {
    loadAllDocTypeCounts();
  }, []);

  useEffect(() => {
    const handler = () => refreshDocuments();
    window.addEventListener("documentsUpdated", handler);
    return () => window.removeEventListener("documentsUpdated", handler);
  }, []);

  const handlePageChange = (direction: "prev" | "next") => {
    const nextPage =
      direction === "next" ? pagination.current + 1 : pagination.current - 1;
    if (
      nextPage > 0 &&
      nextPage <= pagination.total &&
      (direction === "prev" || pagination.continuationToken)
    ) {
      loadDocuments(nextPage);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedRows({
      status: "default",
      data: checked
        ? docs.data.map((d) => ({
            id: d.id,
            doc_id: d.doc_id,
            doc_name: d.doc_name,
          }))
        : [],
    });
  };

  const handleRefClick = async (docRef: {
    docPath: string;
    pageNumber?: number;
    label: string;
  }) => {
    try {
      const sasUrl = await generateSasUrl(docRef.docPath);
      console.log("sas", sasUrl);
      const finalUrl = docRef.pageNumber
        ? `${sasUrl}#page=${docRef.pageNumber}`
        : sasUrl;
      window.open(finalUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      console.error("SAS error", err);
      showNotification({
        title: "Failed to open document",
        message: "Could not generate reference link.",
        color: "red",
      });
    }
  };

  return (
    <Box px="lg" py="xl" style={{ minHeight: "100%", overflowY: "auto" }}>
      <Grid gutter="lg" align="stretch">
        <Grid.Col span={{ base: 12, md: 4, lg: 3 }}>
          <Paper
            p="md"
            withBorder
            shadow="md"
            bg="#1A1B1E"
            style={{ height: "100%" }}
          >
            <Group justify="space-between" mb="sm">
              <Title order={5} c="white">
                Select Data Source
              </Title>
              <Group gap="xs">
                {meta.lastUpdated && (
                  <Text size="xs" c="dimmed">
                    Last updated: {meta.lastUpdated}
                  </Text>
                )}
                <ActionIcon
                  color="blue"
                  variant="light"
                  size="sm"
                  onClick={refreshDocuments}
                  title="Refresh now"
                >
                  <IconRefresh size={16} />
                </ActionIcon>
              </Group>
            </Group>

            <ScrollArea style={{ flex: 1, maxHeight: 600 }}>
              <Table
                withTableBorder
                withColumnBorders
                verticalSpacing="sm"
                horizontalSpacing="md"
              >
                <Table.Tbody>
                  {dataSourceOptions.map((src) => (
                    <Table.Tr
                      key={src.value}
                      style={{ backgroundColor: "#111317" }}
                    >
                      <Table.Td>
                        <Radio
                          label={src.label}
                          value={src.value}
                          checked={filters.source === src.value}
                          onChange={() =>
                            setFilters((prev) => ({
                              ...prev,
                              source: src.value,
                            }))
                          }
                          styles={{ label: { color: "white" } }}
                        />
                      </Table.Td>
                      <Table.Td
                        style={{
                          textAlign: "center",
                          color: "white",
                          fontWeight: 500,
                        }}
                      >
                        {meta.totalBySource[src.value] ?? 0}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </ScrollArea>
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 8, lg: 9 }}>
          <Paper
            p="md"
            withBorder
            shadow="md"
            bg="#1A1B1E"
            className="space-y-4"
          >
            <div className="space-y-2">
              <TextInput
                label="Search"
                placeholder="Search by file name"
                leftSection={<IconSearch size={16} />}
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                styles={{
                  input: { backgroundColor: "#111317", color: "white" },
                }}
              />
              <div className="h-full flex justify-between">
                <div className="w-2/3 flex items-center space-x-2">
                  <DatePickerInput
                    label="Start date"
                    placeholder="Start date"
                    value={
                      filters.dateRange.startDate
                        ? new Date(filters.dateRange.startDate)
                        : null
                    }
                    clearable
                    maxDate={
                      filters.dateRange.endDate
                        ? new Date(
                            new Date(filters.dateRange.endDate).setDate(
                              new Date(filters.dateRange.endDate).getDate() - 1
                            )
                          )
                        : today
                    }
                    onChange={(val) =>
                      setFilters((prev) => ({
                        ...prev,
                        dateRange: {
                          startDate: val,
                          endDate:
                            prev.dateRange.endDate &&
                            val &&
                            prev.dateRange.endDate < val
                              ? null
                              : prev.dateRange.endDate,
                        },
                      }))
                    }
                    styles={{
                      input: { backgroundColor: "#111317", color: "white" },
                    }}
                    className="flex-1"
                  />
                  <DatePickerInput
                    label="End date"
                    placeholder="End date"
                    value={
                      filters.dateRange.endDate
                        ? new Date(filters.dateRange.endDate)
                        : null
                    }
                    clearable
                    minDate={
                      filters.dateRange.startDate
                        ? new Date(
                            new Date(filters.dateRange.startDate).setDate(
                              new Date(filters.dateRange.startDate).getDate() +
                                1
                            )
                          )
                        : undefined
                    }
                    maxDate={today}
                    onChange={(val) =>
                      setFilters((prev) => ({
                        ...prev,
                        dateRange: { ...prev.dateRange, endDate: val },
                      }))
                    }
                    styles={{
                      input: { backgroundColor: "#111317", color: "white" },
                    }}
                    className="flex-1"
                  />
                </div>
                <div className="flex-1 flex items-center justify-end">
                  <Button
                    variant="default"
                    size="compact-sm"
                    leftSection
                    className="group text-sm italic bg-transparent hover:bg-transparent hover:underline hover:decoration-blue-500 border-none font-normal underline-offset-2 hover:text-blue-500 disabled:hover:no-underline disabled:text-gray-500 disabled:hover:text-gray-500"
                    disabled={
                      !filters.search &&
                      !filters.dateRange.startDate &&
                      !filters.dateRange.endDate
                    }
                    onClick={() => {
                      setFilters({
                        source: "GP" as FileType,
                        search: "",
                        dateRange: {
                          startDate: null as string | null,
                          endDate: null as string | null,
                        },
                      });
                    }}
                  >
                    <X
                      size={14}
                      className="group-disabled:text-red-500/50 text-red-500 mt-1"
                    />{" "}
                    clear filters
                  </Button>
                </div>
              </div>
            </div>

            <Box
              style={{ position: "relative", flex: 1 }}
              className="space-y-2"
            >
              {meta.loading && (
                <Overlay
                  color="#000"
                  backgroundOpacity={0.55}
                  blur={2}
                  center
                  zIndex={10}
                >
                  <Loader color="blue" size="lg" />
                </Overlay>
              )}

              <div className="flex items-center justify-between">
                <p className="italic text-sm text-gray-300 mb-2">
                  Found total items:{" "}
                  <span className="text-[#3b82f6]">{docs.count || 0}</span>
                </p>
                {userData.status !== "loading" &&
                  isAdmin &&
                  (selectedRows.data.length > 0 ? (
                    <Button
                      size="sm"
                      variant="filled"
                      className="border border-red-500 bg-red-500 hover:bg-red-500/50 transition text-white"
                      onClick={() => {
                        const result = selectedRows.data
                          .map((item) => {
                            const match = docs.data.find(
                              (val) => val.id === item.id
                            );

                            if (match) {
                              return {
                                id: item.id,
                                doc_id: item.doc_id,
                                doc_name: item.doc_name,
                              };
                            }

                            return null;
                          })
                          .filter(
                            (item): item is deleteDocPropsType => item !== null
                          );

                        setSelectedRows({
                          status: "default",
                          data: result,
                        });
                        setConfirmModalOpen(true);
                      }}
                    >
                      Delete ({selectedRows.data.length})
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="filled"
                      className="grayscale"
                      disabled
                    >
                      Delete Selected
                    </Button>
                  ))}
              </div>

              <ScrollArea style={{ maxHeight: 750 }}>
                <Table
                  withTableBorder
                  withColumnBorders
                  verticalSpacing="sm"
                  horizontalSpacing="md"
                >
                  <Table.Thead>
                    <Table.Tr style={{ backgroundColor: "#2C2F36" }}>
                      {userData.status !== "loading" && isAdmin && (
                        <Table.Th>
                          <Checkbox
                            checked={
                              docs.data.length > 0 &&
                              selectedRows.data.length === docs.data.length &&
                              selectedRows.status === "default"
                            }
                            indeterminate={
                              selectedRows.data.length > 0 &&
                              selectedRows.data.length < docs.data.length &&
                              selectedRows.status === "default"
                            }
                            onChange={(e) =>
                              handleSelectAll(e.currentTarget.checked)
                            }
                          />
                        </Table.Th>
                      )}
                      <Table.Th style={{ color: "#f1f5f9", width: rem(250) }}>
                        Data Source Type
                      </Table.Th>
                      <Table.Th style={{ color: "#f1f5f9" }}>
                        File Name
                      </Table.Th>
                      {userData.status !== "loading" && isAdmin && (
                        <Table.Th
                          style={{ color: "#f1f5f9" }}
                          className="text-center"
                        >
                          Action
                        </Table.Th>
                      )}
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {docs.data.length ? (
                      docs.data.map((doc) => (
                        <Table.Tr
                          key={doc.id}
                          style={{ backgroundColor: "#111317" }}
                        >
                          {userData.status !== "loading" && isAdmin && (
                            <Table.Td>
                              <Checkbox
                                checked={
                                  selectedRows.data.some(
                                    (row) => row.id === doc.id
                                  ) && selectedRows.status === "default"
                                }
                                onChange={(e) =>
                                  setSelectedRows({
                                    status: "default",
                                    data: e.currentTarget.checked
                                      ? [
                                          ...selectedRows.data,
                                          {
                                            id: doc.id,
                                            doc_id: doc.doc_id,
                                            doc_name: doc.doc_name,
                                          },
                                        ]
                                      : selectedRows.data.filter(
                                          (item) => item.id !== doc.id
                                        ),
                                  })
                                }
                              />
                            </Table.Td>
                          )}
                          <Table.Td>
                            {dataSourceOptions.find(
                              (option) => option.value === filters.source
                            )?.label || filters.source}
                          </Table.Td>
                          <Table.Td
                            style={{
                              color: "#3b82f6",
                              textDecoration: "underline",
                            }}
                            title={doc.doc_name}
                          >
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();

                                try {
                                  // Resolve a blob_path string for this row

                                  const label =
                                    doc.doc_name ||
                                    (doc as any).file_name ||
                                    (doc as any).name ||
                                    "Document";

                                  const pageNumber =
                                    Number((doc as any).pageNumber) ||
                                    undefined;

                                  await handleRefClick({
                                    docPath: doc.blod_path,
                                    pageNumber,
                                    label,
                                  });
                                } catch (err) {
                                  console.error("Open doc failed", err);
                                  showNotification({
                                    title: "Failed to open document",
                                    message: "Please try again.",
                                    color: "red",
                                  });
                                }
                              }}
                              className="text-[#3b82f6] underline hover:text-[#2563EB] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 rounded-sm"
                              title={doc.doc_name}
                            >
                              {doc.doc_name?.length > 80
                                ? doc.doc_name.slice(0, 80) + "…"
                                : doc.doc_name}
                            </button>
                          </Table.Td>
                          {userData.status !== "loading" && isAdmin && (
                            <Table.Td className="flex justify-center">
                              <ActionIcon
                                size={30}
                                variant="light"
                                color="red"
                                onClick={() => {
                                  setSelectedRows({
                                    status: "default",
                                    data: [
                                      {
                                        id: doc.id,
                                        doc_id: doc.doc_id,
                                        doc_name: doc.doc_name,
                                      },
                                    ],
                                  });

                                  setConfirmModalOpen(true);
                                  // handleDeleteDocs([
                                  //   {
                                  //     id: doc.id,
                                  //     doc_id: doc.doc_id,
                                  //     doc_name: doc.doc_name,
                                  //   },
                                  // ]);
                                }}
                              >
                                <Trash size={14} />
                              </ActionIcon>
                            </Table.Td>
                          )}
                        </Table.Tr>
                      ))
                    ) : (
                      <Table.Tr>
                        <Table.Td
                          colSpan={
                            userData.status !== "loading" && isAdmin ? 4 : 2
                          }
                          style={{ textAlign: "center", color: "gray" }}
                        >
                          No files found
                        </Table.Td>
                      </Table.Tr>
                    )}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
            </Box>

            <Box
              mt="md"
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <Button
                variant="default"
                disabled={pagination.current <= 1 || meta.loading}
                onClick={() => handlePageChange("prev")}
              >
                Prev
              </Button>
              <Text c="white">
                Page {pagination.current} of {pagination.total}
              </Text>
              <Button
                variant="default"
                disabled={
                  pagination.current >= pagination.total ||
                  !pagination.continuationToken ||
                  meta.loading
                }
                onClick={() => handlePageChange("next")}
              >
                Next
              </Button>
            </Box>
          </Paper>
        </Grid.Col>
      </Grid>

      <Modal
        opened={opened}
        onClose={close}
        title="Documents Deletion Status"
        centered
      >
        <div className="space-y-2">
          {selectedRows.status === "done" && selectedRows.data.length > 0 && (
            <div className="max-h-[240px] overflow-y-auto scroll-surface">
              <Table withTableBorder stickyHeader>
                <Table.Thead className="bg-[#2C2F36]">
                  <Table.Tr>
                    <Table.Th className="w-2/3">Name</Table.Th>
                    <Table.Th className="w-1/3">Is deleted?</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {selectedRows.data.map((item) => (
                    <Table.Tr key={item.id}>
                      <Table.Td title={item.doc_name || ""}>
                        <span className="text-sm">
                          {item.doc_name?.length > 60
                            ? item.doc_name.slice(0, 60) + "..."
                            : item.doc_name}
                        </span>
                      </Table.Td>
                      <Table.Td>
                        {item.deleted ? (
                          <span className="italic text-green-600">Deleted</span>
                        ) : (
                          <span className="italic text-red-500">Failed</span>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </div>
          )}
        </div>
        <div className="flex justify-end mt-4 space-x-2">
          <Button
            onClick={() => {
              close();
              setSelectedRows({ status: "default", data: [] });
            }}
          >
            Close
          </Button>
        </div>
      </Modal>

      <ConfirmDeleteModal
        opened={confirmModalOpen}
        onClose={() => {
          setConfirmModalOpen(false);
        }}
        onConfirm={() => {
          handleDeleteDocs();
          setConfirmModalOpen(false);
        }}
        title="Confirm Deletion"
        message={`Are you sure you want to delete document(s)?`}
      />
    </Box>
  );
}
