import { useState } from "react";
import {
  ActionIcon,
  Menu,
  Textarea,
  Button,
  Group,
  Popover,
  Paper,
  Text,
  Badge,
  Flex,
  ScrollArea,
} from "@mantine/core";
import { MessageCircle, Download, Info } from "lucide-react";
import { Message } from "../../data/messages";
import { handleDownloadChatasPdf } from "../../utils/chatHelpers";
import { useMediaQuery } from "@mantine/hooks";

interface FloatingActionsProps {
  sessionId: string;
  messages: Message[];
  onFeedback: (queryId: string | undefined, payload: any) => void;
  folderName: string | null;
  timestamp: string;
  contextTags: string[];
  inputHeight: number;
}

export default function FloatingActions({
  sessionId,
  messages,
  onFeedback,
  folderName,
  timestamp,
  contextTags,
  inputHeight,
}: FloatingActionsProps) {
  const [infoOpened, setInfoOpened] = useState(false);
  const isMobile = useMediaQuery("(max-width: 768px)");
  return (
    <div
      style={{
        position: "absolute",

        bottom: inputHeight + -50,
        right: 20,
        zIndex: 30,
      }}
    >
      {/* <Group gap="sm" align="center">
        <ActionIcon
          size={30}
          radius="md"
          variant="filled"
          color="gray"
          onClick={() => handleDownloadChatasPdf(messages)}
        >
          <Download size={18} />
        </ActionIcon>

        <Popover
          opened={infoOpened}
          onChange={setInfoOpened}
          position="top-end"
          shadow="lg"
          width={300}
          radius="md"
        >
          <Popover.Target>
            <ActionIcon
              size={30}
              radius="md"
              variant="filled"
              color="teal"
              onClick={() => setInfoOpened((o) => !o)}
            >
              <Info size={18} />
            </ActionIcon>
          </Popover.Target>

          <Popover.Dropdown
            style={{
              background: "rgba(30,41,59,0.95)",
              color: "#f1f5f9",
              padding: 0,
            }}
          >
            <Paper p="md" radius="md" style={{ background: "transparent" }}>
              <Text size="sm" fw={600} mb={4}>
                📁 {folderName || "No Folder"}
              </Text>

              <Text size="xs" opacity={0.6} mb="sm">
                {timestamp}
              </Text>

              <ScrollArea.Autosize mah={200} type="always" offsetScrollbars>
                <Flex wrap="wrap" gap={4}>
                  {contextTags.map((tag, i) => (
                    <Badge
                      key={i}
                      size="xs"
                      radius="sm"
                      variant="light"
                      title={!isMobile ? tag : undefined}
                      styles={{
                        root: {
                          backgroundColor: "#334155",
                          color: "#f8fafc",
                          padding: "2px 6px",
                          fontSize: "11px",
                          maxWidth: "100%",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: isMobile ? "normal" : "nowrap",
                          lineHeight: 1.2,
                        },
                      }}
                    >
                      {tag}
                    </Badge>
                  ))}
                </Flex>
              </ScrollArea.Autosize>
            </Paper>
          </Popover.Dropdown>
        </Popover>
      </Group> */}
    </div>
  );
}
