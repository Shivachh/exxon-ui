import React, { Dispatch, SetStateAction, useState } from "react";
import { ActionIcon, Textarea, Text, Tooltip } from "@mantine/core";
import { v4 as uuidv4 } from "uuid";
import { SendHorizonal } from "lucide-react";
import { Message } from "../../data/messages";

interface ChatInputProps {
  onSend: (text: string, id: string) => void;
  disabled?: boolean;
  lastMessage?: Message;
  text: string;
  setText: Dispatch<SetStateAction<string>>;
}

const MAX_CHARS = 8000;

const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  disabled = false,
  lastMessage,
  text,
  setText,
}) => {
  // const [text, setText] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.altKey || e.shiftKey)) {
      e.preventDefault();
      const { selectionStart, selectionEnd } = e.currentTarget;
      setText(
        text.substring(0, selectionStart) + "\n" + text.substring(selectionEnd)
      );
      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.currentTarget.value;
    if (value.length <= MAX_CHARS) setText(value);
  };

  const handleSubmit = () => {
    if (!text.trim() || disabled) return;
    const newId = uuidv4();
    onSend(text.trim(), newId);
    setText("");
  };

  return (
    <div
      className="w-full px-6 space-y-2"
      style={{
        backgroundColor: "white",
        border: "none",
        boxShadow: "none",
      }}
    >
      {lastMessage &&
        lastMessage.followup_queries &&
        lastMessage.followup_queries?.length > 0 && (
          <div className="w-full overflow-hidden">
            <div className="grid [grid-template-columns:repeat(3,auto)] [grid-template-rows:1fr] gap-x-2 gap-y-0">
              {lastMessage.followup_queries.slice(0, 3).map((query, index) => (
                <Tooltip
                  label={query}
                  withArrow
                  key={index}
                  className="max-w-[600px] text-wrap"
                >
                  <div
                    key={index}
                    className="truncate whitespace-nowrap py-2 px-3 rounded-xl shadow bg-blue-100/30 border border-gray-300 hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition text-gray-700 text-xs font-semibold"
                    onClick={() => {
                      setText(query);
                    }}
                  >
                    {query}
                  </div>
                </Tooltip>
              ))}
            </div>
          </div>
        )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="flex flex-col w-full"
      >
        <div className="flex items-center gap-3">
          <Textarea
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={
              disabled
                ? "Please wait..."
                : "Ask about projects, costs, equipment specs, regulations..."
            }
            radius="xl"
            size="md"
            autosize
            minRows={1}
            maxRows={6}
            className="flex-1"
            styles={{
              input: {
                backgroundColor: "white",
                border: "1px solid #E5E7EB",
                boxShadow: "none",
                fontSize: "14px",
                color: "#111827",
                padding: "10px 14px",
              },
            }}
            disabled={disabled}
          />

          <ActionIcon
            type="submit"
            radius="xl"
            size="lg"
            // color="blue"
            disabled={disabled || text.trim().length === 0}
            style={{
              width: "40px",
              height: "40px",
              flexShrink: 0,
              alignSelf: "flex-start",
              marginTop: "4px",
            }}
            className="bg-[#1971c2] disabled:opacity-50"
          >
            <SendHorizonal
              size={18}
              className="text-[#FFFFFF] disabled:opacity-80"
            />
          </ActionIcon>
        </div>

        <Text
          size="xs"
          color={text.length === MAX_CHARS ? "red" : "dimmed"}
          style={{ textAlign: "right", marginTop: "4px" }}
        >
          {text.length}/{MAX_CHARS}
        </Text>
      </form>
    </div>
  );
};

export default ChatInput;
