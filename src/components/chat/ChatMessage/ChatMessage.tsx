import React from "react";
import { Box, Paper, Text } from "@mantine/core";
import {
  Message,
  FeedbackPayloadType,
  citationclickpayload,
} from "../../../data/messages";
import AssistantMessage from "./AssistantMessage";
import { Sparkles } from "lucide-react";
import { ContextMappings } from "../../../data/contexts";
import { Folder } from "../../../data/folders";

interface ChatMessageProps {
  message: Message;
  prevMessage?: Message;
  folderName: string | null;
  sessionName: string | null;
  folderDetails: Folder | null;
  contextMappings: ContextMappings | null;
  msgIndex?: number;
  messages: Message[];
  onCitationClick?: (doc: citationclickpayload) => void;
  handleFeedback?: (
    queryId: string | undefined,
    payload: FeedbackPayloadType
  ) => void;
  setIsScroll: React.Dispatch<React.SetStateAction<boolean>>;
  isLastMessage: boolean;
  handleRetry: (msgId: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  folderName,
  folderDetails,
  sessionName,
  contextMappings,
  msgIndex,
  messages,
  onCitationClick,
  handleFeedback,
  setIsScroll,
  isLastMessage,
  handleRetry,
}) => {
  const isUser = message.role === "user";
  const markdown =
    message.contentType === "markdown" && typeof message.content === "string"
      ? message.content
      : "";

  return (
    <Box
      className="chat-message"
      id={`chat-msg-${msgIndex}`}
      px="sm"
      my="md"
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
      }}
    >
      <Box
        style={{
          maxWidth: isUser ? "75%" : "85%",
          display: "flex",
          flexDirection: isUser ? "row-reverse" : "row",
          gap: "8px",
          position: "relative",
        }}
      >
        {!isUser && (
          <Box
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginRight: "6px",
              position: "relative",
            }}
          >
            <Sparkles size={16} color="#2563eb" style={{ marginTop: "2px" }} />

            <Text
              size="xs"
              c="gray"
              style={{
                position: "absolute",
                top: "-20px",
                whiteSpace: "nowrap",
                fontSize: "11px",
              }}
            >
              {message.createdAt
                ? new Date(message.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </Text>
          </Box>
        )}

        <Paper
          shadow="xs"
          // radius="lg"
          p="md"
          className={`text-sm leading-relaxed rounded-[18px] ${
            isUser
              ? "bg-[#DFEEFF] text-[#1E3A8A] rounded-tr-[2px]"
              : "bg-[#F0F4F8] text-[#2E2E2E] border border-gray-200 rounded-tl-[2px]"
          }`}
        >
          {isUser ? (
            <Text
              style={{
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
              className="text-[16px]"
            >
              {markdown}
            </Text>
          ) : (
            <div className="assistant-markdown-container">
              <AssistantMessage
                sessionName={sessionName}
                folderDetails={folderDetails}
                message={message}
                messages={messages}
                folderName={folderName}
                contextMappings={contextMappings}
                msgIndex={msgIndex}
                onCitationClick={onCitationClick}
                handleFeedback={handleFeedback}
                setIsScroll={setIsScroll}
                isLastMessage={isLastMessage}
                handleRetry={handleRetry}
              />
            </div>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default ChatMessage;
