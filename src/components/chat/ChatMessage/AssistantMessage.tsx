import React, { useState } from "react";
import { Box, Button, Text } from "@mantine/core";
import {
  Message,
  FeedbackPayloadType,
  citationclickpayload,
} from "../../../data/messages";
import { getRenderedCitations } from "../../../utils/getRenderedCitations";
import { generateSasUrl } from "../../../services/chatService";
import { showNotification } from "@mantine/notifications";
import MarkdownAnswerRenderer from "../../common/MarkdownAnswerRenderer";
import MessageTracingAccordion from "./MessageTracingAccordion";
import ReferencesSection from "./ReferencesSection";
import MessageFeedbackBar from "./MessageFeedbackBar";
import { ContextMappings } from "../../../data/contexts";
import { Folder } from "../../../data/folders";
import { RotateCcw } from "lucide-react";
interface AssistantMessageProps {
  message: Message;
  folderName: string | null;
  contextMappings: ContextMappings | null;
  sessionName: string | null;
  folderDetails: Folder | null;
  msgIndex?: number;
  messages: Message[];
  pageNumber?: number;
  onCitationClick?: (doc: citationclickpayload) => void;
  handleFeedback?: (
    queryId: string | undefined,
    payload: FeedbackPayloadType
  ) => void;
  setIsScroll: React.Dispatch<React.SetStateAction<boolean>>;
  isLastMessage: boolean;
  handleRetry: (msgId: string) => void;
}

const AssistantMessage: React.FC<AssistantMessageProps> = ({
  message,
  folderName,
  sessionName,
  folderDetails,
  contextMappings,
  msgIndex,
  pageNumber,
  messages,
  onCitationClick,
  handleFeedback,
  setIsScroll,
  isLastMessage,
  handleRetry,
}) => {
  const [collapseOpen, setCollapseOpen] = useState(false);
  let markdown = "";

  // determine markdown source
  if (
    message.contentType === "markdown" &&
    typeof message.content === "string"
  ) {
    markdown = message.content;
  } else if (
    message.contentType === "rich" &&
    typeof message.content === "object" &&
    message.content?.answer
  ) {
    markdown = message.content.answer;
  } else if (
    message.contentType === "rich" &&
    typeof message.content === "object" &&
    message.content?.title
  ) {
    markdown = message.content.title;
  }

  // extract sections from rich messages
  const sections =
    message.contentType === "rich" &&
    typeof message.content === "object" &&
    Array.isArray(message.content.sections)
      ? message.content.sections
      : [];

  const { cited, retrievedNotUsed } = getRenderedCitations(markdown, sections);

  // handle citation or reference click
  const handleRefClick = async (ref: {
    docPath: string;
    pageNumber: number;
    label: string;
  }) => {
    try {
      const url = await generateSasUrl(ref.docPath);
      onCitationClick?.({
        url,
        docPath: ref.docPath,
        title: ref.label,
        msgIndex,
        pageNumber: ref.pageNumber,
      });
    } catch {
      showNotification({
        title: "Failed to open document",
        message: "Could not generate reference link.",
        color: "red",
      });
    }
  };

  return (
    <Box className="space-y-4">
      {/* tracing info */}
      {message.tracing.length > 0 && (
        <MessageTracingAccordion message={message} />
      )}

      {/* typing indicator */}
      {message.contentType === "typing" && (
        <Text size="sm" c="dark" style={{ fontStyle: "italic" }}>
          CADET is typing...
        </Text>
      )}

      {/* main markdown answer */}
      {markdown && (
        <Box className="assistant-markdown-container">
          <MarkdownAnswerRenderer
            content={markdown}
            citations={cited}
            onCitationClick={handleRefClick}
          />
          {isLastMessage && message.status === "timeout" && (
            <Button
              variant="default"
              size="compact-xs"
              className="bg-red-100 border border-red-200 rounded text-red-500 font-medium hover:bg-red-200 hover:border-red-300 hover:text-red-500"
              onClick={() => {
                if (message.id) {
                  handleRetry(message.id);
                }
              }}
            >
              <RotateCcw size={14} className="mr-1" /> Retry
            </Button>
          )}
        </Box>
      )}

      {/* supporting references */}
      {(cited.length > 0 || retrievedNotUsed.length > 0) && (
        <ReferencesSection
          cited={cited}
          retrievedNotUsed={retrievedNotUsed}
          collapseOpen={collapseOpen}
          setCollapseOpen={setCollapseOpen}
          onRefClick={handleRefClick}
        />
      )}

      {/* feedback bar */}
      {!message.streaming && message.responseTimeMs != null && (
        <MessageFeedbackBar
          message={message}
          allMessages={messages}
          handleFeedback={handleFeedback}
          setIsScroll={setIsScroll}
          contextMappings={contextMappings}
          folderName={folderName}
          sessionName={sessionName}
          folderDetails={folderDetails}
        />
      )}
    </Box>
  );
};

export default AssistantMessage;
