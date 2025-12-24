import {
  Box,
  Button,
  Group,
  Paper,
  Select,
  Stack,
  Table,
  Text,
  ActionIcon,
} from "@mantine/core";
import { IconUpload, IconRefresh, IconX } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { Dropzone, MIME_TYPES } from "@mantine/dropzone";
import {
  getUploadStatus,
  uploadDocuments,
} from "../../../services/fileService";
import { notifications } from "@mantine/notifications";
import { UploadStatusItem } from "../../../data/files";

const mockDataSourceOptions = [
  { value: "JEP", label: "JEP" },
  { value: "GP", label: "GP" },
];

export default function AdminUploadDocument() {
  const [dataSource, setDataSource] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [batchId, setBatchId] = useState<string>(() => uuidv4());
  const [uploadStatus, setUploadStatus] = useState<UploadStatusItem[]>([]);
  const [loading, setLoading] = useState(true);

  console.log("files----", files);

  useEffect(() => {
    const fetchAllPreviousStatuses = async () => {
      const batchIds: string[] = JSON.parse(
        localStorage.getItem("emassist-batch-ids") || "[]"
      );
      const allStatuses: UploadStatusItem[] = [];

      for (const id of batchIds) {
        try {
          const res = await getUploadStatus(id);
          const items = res.data.map((item: any) => ({
            fileName: item.FileName,
            status: item.status,
          }));
          allStatuses.push(...items);
        } catch (err: any) {
          console.warn(`Failed to fetch status for batch ${id}:`, err.message);
        }
      }

      setUploadStatus(allStatuses);
      setLoading(false);
    };

    fetchAllPreviousStatuses();
  }, []);

  const handleUpload = async () => {
    if (!files.length || !dataSource) return;

    setUploading(true);
    const newBatchId = uuidv4();
    setBatchId(newBatchId);

    const existingBatches = JSON.parse(
      localStorage.getItem("emassist-batch-ids") || "[]"
    );
    const updatedBatches = Array.from(
      new Set([newBatchId, ...existingBatches])
    );
    localStorage.setItem("emassist-batch-ids", JSON.stringify(updatedBatches));

    try {
      await uploadDocuments(files, newBatchId, dataSource);

      const statusResponse = await getUploadStatus(newBatchId);
      const fileStatusArray = statusResponse.data;

      const mappedStatus: UploadStatusItem[] = fileStatusArray.map(
        (item: any) => ({
          fileName: item.FileName,
          status: item.status,
        })
      );

      setUploadStatus((prev) => [...prev, ...mappedStatus]);
      setFiles([]);
      notifications.show({
        title: "Upload Successful",
        message: "Files uploaded successfully.",
        color: "green",
      });
    } catch (error: any) {
      notifications.show({
        title: "Upload Error",
        message: error.message,
        color: "red",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Box px="lg" py="xl" c="white">
      <Select
        data={mockDataSourceOptions}
        label="Select Data Source Type"
        placeholder="Choose one"
        searchable
        nothingFoundMessage="Nothing found"
        onChange={setDataSource}
        value={dataSource}
        clearable
        mb="lg"
      />

      <Paper withBorder shadow="md" p="xl" bg="#1A1B1E">
        <Stack gap="md">
          <Dropzone
            onDrop={(acceptedFiles) => setFiles(acceptedFiles.slice(0, 5))}
            onReject={() =>
              notifications.show({
                title: "Invalid file(s)",
                message: "Only PDF files under 100MB are allowed.",
                color: "red",
              })
            }
            maxSize={100 * 1024 * 1024}
            accept={[MIME_TYPES.pdf]}
            multiple
          >
            <Group
              justify="center"
              align="center"
              style={{
                minHeight: 140,
                border: "2px dashed #4b5563",
                borderRadius: 8,
                backgroundColor: "#1A1B1E",
                cursor: "pointer",
                padding: "24px",
                textAlign: "center",
              }}
            >
              <Stack align="center" gap={4}>
                <IconUpload size={36} />
                <Text size="sm">Drag PDF file(s) here or click to select</Text>
                <Text size="xs" c="dimmed">
                  Max 100MB per file • Up to 5 PDFs allowed
                </Text>
              </Stack>
            </Group>
          </Dropzone>

          {files.length > 0 && (
            <Stack gap="xs" mt="sm">
              {files.map((file, index) => (
                <Group
                  key={index}
                  justify="space-between"
                  bg="#111317"
                  p="sm"
                  style={{ borderRadius: 6 }}
                >
                  <Text size="sm">{file.name}</Text>
                  <ActionIcon
                    variant="light"
                    color="red"
                    onClick={() =>
                      setFiles((prev) => prev.filter((_, i) => i !== index))
                    }
                  >
                    <IconX size={14} />
                  </ActionIcon>
                </Group>
              ))}
            </Stack>
          )}

          <Text size="xs" c="dimmed" ta="center">
            Limit 100MB per file • PDF only
          </Text>

          {(!dataSource || !files.length) && (
            <Text size="xs" c="red.4" ta="center" mt="xs">
              Please select a document type and upload at least one PDF to
              enable upload.
            </Text>
          )}

          <Button
            onClick={handleUpload}
            disabled={!files.length || !dataSource}
            loading={uploading}
            fullWidth
            mt="sm"
          >
            Upload
          </Button>
        </Stack>
      </Paper>

      <Box mt="xl">
        <Group justify="space-between" mb="xs">
          <Text fw={500} size="md" c="white">
            Upload Status
          </Text>
          <ActionIcon
            variant="filled"
            color="blue"
            size="sm"
            onClick={async () => {
              try {
                const batchIds: string[] = JSON.parse(
                  localStorage.getItem("emassist-batch-ids") || "[]"
                );
                const allRefreshedStatus: UploadStatusItem[] = [];

                for (const id of batchIds) {
                  const res = await getUploadStatus(id);
                  const items = res.data.map((item: any) => ({
                    fileName: item.FileName,
                    status: item.status,
                  }));
                  allRefreshedStatus.push(...items);
                }

                setUploadStatus(allRefreshedStatus);
              } catch (err: any) {
                notifications.show({
                  title: "Status Error",
                  message: err.message,
                  color: "red",
                });
              }
            }}
          >
            <IconRefresh size={16} />
          </ActionIcon>
        </Group>

        <Table
          withTableBorder
          verticalSpacing="sm"
          horizontalSpacing="md"
          style={{
            borderRadius: 8,
            overflow: "hidden",
            fontSize: "14px",
            color: "white",
            backgroundColor: "#1A1B1E",
          }}
        >
          <thead
            style={{
              backgroundColor: "#2C2F36",
            }}
          >
            <tr>
              <th
                style={{
                  textAlign: "left",
                  padding: "10px 16px",
                  color: "#f1f5f9",
                }}
              >
                File Name
              </th>
              <th
                style={{
                  textAlign: "right",
                  padding: "10px 16px",
                  color: "#f1f5f9",
                }}
              >
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={2}
                  style={{ textAlign: "center", padding: "16px" }}
                >
                  <Text size="sm" c="dimmed">
                    Loading upload status...
                  </Text>
                </td>
              </tr>
            ) : uploadStatus.length ? (
              uploadStatus.map((item, index) => (
                <tr key={index} style={{ backgroundColor: "#111317" }}>
                  <td style={{ padding: "12px 16px", textAlign: "left" }}>
                    {item.fileName}
                  </td>
                  <td
                    style={{
                      padding: "12px 16px",
                      textAlign: "right",
                      fontWeight: 500,
                      color:
                        item.status === "success"
                          ? "#22c55e"
                          : item.status === "already_exists"
                          ? "#eab308"
                          : item.status === "failed"
                          ? "#ef4444"
                          : "#3b82f6",
                    }}
                  >
                    {item.status}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={2}
                  style={{ padding: "12px 16px", textAlign: "center" }}
                >
                  No status available
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Box>
    </Box>
  );
}
