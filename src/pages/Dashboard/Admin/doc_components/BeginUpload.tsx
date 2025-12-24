import {
  ActionIcon,
  Center,
  RingProgress,
  Stack,
  Tooltip,
} from "@mantine/core";
import { IconCheck, IconX } from "@tabler/icons-react";
import React, { memo } from "react";
import { BeginUploadProps } from "../../../../data/files";

const BeginUpload: React.FC<BeginUploadProps> = ({
  activeFiles,
  overallProgress,
  cancelFile,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-3">
        <div className="">
          <span className="text-sm font-medium">Total files: </span>
          <span className="text-cyan-500 font-medium">
            {activeFiles.length}
          </span>
        </div>
        <div>|</div>
        <div>
          <span className="text-sm font-medium">Overall progress: </span>
          <span className="text-cyan-500 font-medium">{overallProgress}%</span>
        </div>
      </div>
      <Stack
        gap="xs"
        mt="sm"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 max-h-[200px] overflow-y-auto scroll-surface"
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
                          <span className="text-[8px]">{item.progress}%</span>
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
          </div>
        ))}
      </Stack>
    </div>
  );
};

export default memo(BeginUpload);
