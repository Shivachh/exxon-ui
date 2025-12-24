import React, { useEffect, useState, useCallback } from "react";
import {
  Popover,
  Tooltip,
  Button,
  Rating,
  Stack,
  Menu,
  ActionIcon,
  Textarea,
  Group,
} from "@mantine/core";
import {
  AlarmClockPlus,
  MessageCircle,
  SquareChartGantt,
  Download,
} from "lucide-react";
import { Message, FeedbackPayloadType } from "../../../data/messages";
import { ContextMappings, ContextPayload } from "../../../data/contexts";
import { Folder } from "../../../data/folders";
import { handleDownloadChatasPdf } from "../../../utils/chatHelpers";
import { useAuth } from "../../../auth/useAuth";
import axios from "axios";
import { formatDurationFromSeconds } from "../../../services/chatService";
interface MessageFeedbackBarProps {
  message: Message;
  handleFeedback?: (
    queryId: string | undefined,
    payload: FeedbackPayloadType
  ) => void;
  setIsScroll: React.Dispatch<React.SetStateAction<boolean>>;
  allMessages?: Message[];
  contextMappings?: ContextMappings | null;
  folderName: string | null;
  sessionName: string | null;
  folderDetails: Folder | null;
}

const MessageFeedbackBar: React.FC<MessageFeedbackBarProps> = ({
  message,
  sessionName,
  folderDetails,
  contextMappings,
  folderName,
  handleFeedback,
  setIsScroll,
  allMessages = [],
}) => {
  const [opened, setOpened] = useState(false);
  const [openedActivity, setOpenedActivity] = useState(false);
  const [feedbackOpened, setFeedbackOpened] = useState(false);
  const { account } = useAuth();

  const { feedback } = message;
  const [additionalFeedback, setAdditionalFeedback] = useState<{
    text_rating?: string | null;
    comments?: string | null;
  }>({
    text_rating: feedback?.text_rating || "",
    comments: feedback?.comments || "",
  });

  const feedbackOptions = [
    { label: "Great session – got the information I needed", value: "great" },
    {
      label: "Partially helpful – missed some important details",
      value: "partial",
    },
    {
      label: "Not accurate – didn’t address what I was asking",
      value: "not_accurate",
    },
    {
      label: "Too broad/generic – needed more specific results",
      value: "broad",
    },
    { label: "Took too long/too many steps to get my answer", value: "slow" },
    { label: "Other", value: "other" },
  ];

  useEffect(() => {
    setAdditionalFeedback({
      text_rating: feedback?.text_rating || "",
      comments: feedback?.comments || "",
    });
  }, [feedback]);

  const handleRatingChange = useCallback(
    (val: number) => {
      setIsScroll(true);
      handleFeedback?.(message.id, {
        ...feedback,
        user_rating: String(val),
      });
    },
    [feedback, handleFeedback, message.id, setIsScroll]
  );

  const handleTimeSavedClick = useCallback(
    (opt: string) => {
      setIsScroll(true);
      handleFeedback?.(message.id, {
        ...feedback,
        time_saved_minutes: opt,
      });
      setOpened(false);
    },
    [feedback, handleFeedback, message.id, setIsScroll]
  );

  const handleActivityClick = useCallback(
    (activity: string) => {
      setIsScroll(true);
      handleFeedback?.(message.id, {
        ...feedback,
        key_Activity: activity,
      });
      setOpenedActivity(false);
    },
    [feedback, handleFeedback, message.id, setIsScroll]
  );

  const handleFeedbackSubmit = useCallback(() => {
    setFeedbackOpened(false);
    setIsScroll(true);
    handleFeedback?.(message.id, {
      ...feedback,
      ...additionalFeedback,
    });
  }, [additionalFeedback, feedback, handleFeedback, message.id, setIsScroll]);

  const mediumGray = "#4b5563";
  const darkGrayHover = "#1f2937";
  const dropdownBg = "#ffffff";
  const buttonBase = "#ffffff";
  const buttonHover = "#f3f4f6";
  const buttonBorder = "#e5e7eb";
  const buttonText = "#374151";

  return (
    <div className="pt-2 border-t border-slate-600 flex justify-between items-center mt-2">
      <Group
        gap={6}
        align="center"
        style={{ padding: "4px 2px", flexWrap: "wrap" }}
      >
        <Tooltip label="Rate the response" withArrow>
          <Rating
            value={Number(feedback?.user_rating)}
            onChange={handleRatingChange}
            count={5}
            size="xs"
            color="yellow"
          />
        </Tooltip>

        {/* Time saved */}
        <Popover
          opened={opened}
          onChange={setOpened}
          position="bottom"
          withArrow
          shadow="md"
        >
          <Popover.Target>
            <Tooltip label="Time saved (minutes)" withArrow>
              <ActionIcon
                size={22}
                variant="subtle"
                style={{ color: mediumGray, transition: "color 0.15s ease" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = darkGrayHover)
                }
                onMouseLeave={(e) => (e.currentTarget.style.color = mediumGray)}
                onClick={() => setOpened((o) => !o)}
              >
                <AlarmClockPlus size={16} />
              </ActionIcon>
            </Tooltip>
          </Popover.Target>
          <Popover.Dropdown
            p={6}
            style={{
              backgroundColor: dropdownBg,
              borderRadius: "8px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
            }}
          >
            <Stack gap={4}>
              {["0", "5", "30", "60"].map((opt) => (
                <Button
                  key={opt}
                  size="xs"
                  variant="light"
                  color="gray"
                  style={{
                    backgroundColor: buttonBase,
                    border: `1px solid ${buttonBorder}`,
                    color: buttonText,
                    transition: "background 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = buttonHover)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = buttonBase)
                  }
                  onClick={() => handleTimeSavedClick(opt)}
                  rightSection={
                    feedback?.time_saved_minutes === opt ? "✓" : null
                  }
                >
                  {opt} min
                </Button>
              ))}
            </Stack>
          </Popover.Dropdown>
        </Popover>

        {/* Key activity */}
        <Popover
          opened={openedActivity}
          onChange={setOpenedActivity}
          position="bottom"
          withArrow
          shadow="md"
        >
          <Popover.Target>
            <Tooltip label="Key activity" withArrow>
              <ActionIcon
                size={22}
                variant="subtle"
                style={{ color: mediumGray, transition: "color 0.15s ease" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = darkGrayHover)
                }
                onMouseLeave={(e) => (e.currentTarget.style.color = mediumGray)}
                onClick={() => setOpenedActivity((o) => !o)}
              >
                <SquareChartGantt size={16} />
              </ActionIcon>
            </Tooltip>
          </Popover.Target>
          <Popover.Dropdown
            p={6}
            style={{
              backgroundColor: dropdownBg,
              borderRadius: "8px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
            }}
          >
            <Stack gap={4}>
              {[
                "familiarize_with_subject_matter",
                "design_and_optimize",
                "build_design_specifications",
                "create_bid_documents",
                "evaluate_bids",
                "kick_off_next_phase",
                "other",
              ].map((activity) => (
                <Button
                  key={activity}
                  size="xs"
                  variant="light"
                  color="gray"
                  style={{
                    backgroundColor: buttonBase,
                    border: `1px solid ${buttonBorder}`,
                    color: buttonText,
                    transition: "background 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = buttonHover)
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = buttonBase)
                  }
                  onClick={() => handleActivityClick(activity)}
                  rightSection={
                    feedback?.key_Activity === activity ? "✓" : null
                  }
                >
                  {activity
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (l) => l.toUpperCase())}
                </Button>
              ))}
            </Stack>
          </Popover.Dropdown>
        </Popover>

        {/* Feedback comments */}
        <Menu
          shadow="md"
          width={280}
          opened={feedbackOpened}
          onChange={setFeedbackOpened}
          closeOnItemClick={false}
        >
          <Menu.Target>
            <Tooltip label="Add comment" withArrow>
              <ActionIcon
                size={22}
                variant="subtle"
                style={{ color: mediumGray, transition: "color 0.15s ease" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = darkGrayHover)
                }
                onMouseLeave={(e) => (e.currentTarget.style.color = mediumGray)}
                onClick={() => setFeedbackOpened((o) => !o)}
              >
                <MessageCircle size={16} />
              </ActionIcon>
            </Tooltip>
          </Menu.Target>
          <Menu.Dropdown
            style={{
              backgroundColor: dropdownBg,
              borderRadius: "8px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
            }}
          >
            <Menu.Label>Feedback type</Menu.Label>
            {feedbackOptions.map((opt) => (
              <Menu.Item
                key={opt.value}
                style={{
                  backgroundColor:
                    additionalFeedback.text_rating === opt.value
                      ? "#e5e7eb"
                      : buttonBase,
                  color: buttonText,
                  borderRadius: "6px",
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = buttonHover)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    additionalFeedback.text_rating === opt.value
                      ? "#e5e7eb"
                      : buttonBase)
                }
                onClick={() =>
                  setAdditionalFeedback((prev) => ({
                    ...prev,
                    text_rating: opt.value,
                  }))
                }
                rightSection={
                  additionalFeedback.text_rating === opt.value ? "✓" : null
                }
              >
                {opt.label}
              </Menu.Item>
            ))}
            <Textarea
              placeholder="Additional comments..."
              autosize
              minRows={2}
              value={additionalFeedback.comments || ""}
              onChange={(e) =>
                setAdditionalFeedback((prev) => ({
                  ...prev,
                  comments: e.target.value,
                }))
              }
              mt="xs"
              styles={{
                input: {
                  backgroundColor: buttonBase,
                  borderColor: buttonBorder,
                  color: buttonText,
                },
              }}
            />
            <Button
              fullWidth
              mt="sm"
              variant="filled"
              color="gray"
              style={{
                backgroundColor: "#f3f4f6",
                color: "#111827",
              }}
              onClick={handleFeedbackSubmit}
            >
              Submit
            </Button>
          </Menu.Dropdown>
        </Menu>

        {/* Download */}
        <Tooltip label="Download chat as PDF" withArrow>
          <ActionIcon
            size={22}
            variant="subtle"
            style={{ color: mediumGray, transition: "color 0.15s ease" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = darkGrayHover)}
            onMouseLeave={(e) => (e.currentTarget.style.color = mediumGray)}
            onClick={() =>
              handleDownloadChatasPdf(
                allMessages,
                folderName,
                contextMappings,
                account,
                folderDetails,
                sessionName
              )
            }
          >
            <Download size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>

      <p className="text-xs">
        ⏱️
        {message.responseTimeMs
          ? formatDurationFromSeconds(message.responseTimeMs)
          : ""}
      </p>
    </div>
  );
};

export default MessageFeedbackBar;
