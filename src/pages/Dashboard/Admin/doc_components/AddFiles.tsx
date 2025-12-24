import {
  ActionIcon,
  Button,
  Group,
  Select,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import React, { memo } from "react";
import {
  AddFilesProps,
  dataSourceCategoryOptions,
  dataSourceOptions,
  DocSourceCategoryType,
  FileType,
} from "../../../../data/files";
import { IconAlertCircle, IconUpload, IconX } from "@tabler/icons-react";
import { Dropzone, MIME_TYPES } from "@mantine/dropzone";
import { X } from "lucide-react";

const AddFiles: React.FC<AddFilesProps> = ({
  dataSource,
  setDataSource,
  docSourceCategory,
  setDocSourceCategory,
  onDrop,
  activeFiles,
  setFiles,
  cancelFile,
}) => {
  return (
    <div className="space-y-6 ">
      <Select
        data={dataSourceOptions}
        allowDeselect={false}
        label="Select Data Source Type"
        description="Choose where the documents will be stored"
        placeholder="Select a source"
        value={dataSource}
        onChange={(val) => setDataSource(val as FileType)}
        styles={{
          label: { color: "white", fontWeight: 500 },
          description: { color: "gray", fontSize: "0.85rem" },
          input: { backgroundColor: "#111317", color: "white" },
          dropdown: { backgroundColor: "#1A1B1E", color: "white" },
        }}
        clearable={false}
        // disabled={uploading}
      />
      {!dataSource && (
        <Group mt="sm" gap="xs">
          <IconAlertCircle size={16} color="red" />
          <Text size="sm" c="red.4">
            Please select a document type to enable uploads.
          </Text>
        </Group>
      )}
      {dataSource === "PTG" && (
        <>
          <Select
            data={dataSourceCategoryOptions}
            allowDeselect={false}
            label="Select Category"
            description="Choose the document category"
            placeholder="Select a category"
            value={docSourceCategory}
            onChange={(val) =>
              setDocSourceCategory(val as DocSourceCategoryType)
            }
            styles={{
              label: { color: "white", fontWeight: 500 },
              description: { color: "gray", fontSize: "0.85rem" },
              input: { backgroundColor: "#111317", color: "white" },
              dropdown: { backgroundColor: "#1A1B1E", color: "white" },
            }}
            clearable={false}
          />

          {!docSourceCategory && (
            <Group mt="sm" gap="xs">
              <IconAlertCircle size={16} color="red" />
              <Text size="sm" c="red.4">
                Please select a document category to enable uploads.
              </Text>
            </Group>
          )}
        </>
      )}

      <Dropzone
        onDrop={onDrop}
        maxSize={100 * 1024 * 1024}
        accept={[MIME_TYPES.pdf]}
        multiple
        disabled={!dataSource}
        className="border-2 border-dashed border-[#4b5563] rounded-md"
      >
        <Group
          justify="center"
          align="center"
          style={{ minHeight: 120 }}
          className={`${
            !dataSource ? "cursor-not-allowed opacity-50" : "cursor-pointer"
          }`}
        >
          <IconUpload size={36} />
          <Text size="sm">Drag & Drop PDFs or click to select</Text>
        </Group>
      </Dropzone>
      <div className="space-y-3">
        {activeFiles.length ? (
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-medium">Total files: </span>
              <span className="text-cyan-500 font-medium">
                {activeFiles.length}
              </span>
            </div>
            <Button
              size="compact-xs"
              variant="subtle"
              onClick={() => {
                setFiles([]);
              }}
              className="text-white"
            >
              <X size={16} className="mr-1 text-red-400" />
              Remove all files
            </Button>
          </div>
        ) : (
          <></>
        )}
        <Stack
          gap="xs"
          mt="sm"
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 max-h-[200px] overflow-y-auto scroll-surface p-2"
        >
          {activeFiles.map((item) => (
            <div
              key={item.id}
              className="w-full flex items-center bg-[#111317] rounded-md px-2 py-2"
            >
              <Tooltip
                label={item.file.name}
                position="top-start"
                withArrow
                transitionProps={{ transition: "pop-bottom-right" }}
                className="max-w-[600px] text-wrap"
              >
                <p className="flex-1 text-xs">
                  {item.file.name.length > 35
                    ? item.file.name.slice(0, 35) + "..."
                    : item.file.name}
                </p>
              </Tooltip>

              <ActionIcon
                size={30}
                variant="light"
                color="red"
                onClick={() => cancelFile(item.id)}
              >
                <IconX size={14} />
              </ActionIcon>
            </div>
          ))}
        </Stack>
      </div>
    </div>
  );
};

export default memo(AddFiles);
