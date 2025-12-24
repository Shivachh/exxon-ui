import React, { useState, useEffect, FC } from "react";
import { Accordion, Button, Skeleton } from "@mantine/core";
import {
  ChevronUp,
  ChevronDown,
  CircleCheckBig,
  Blend,
  Shapes,
} from "lucide-react";
import { Message } from "../../../data/messages";
import { formatDurationFromSeconds } from "../../../services/chatService";

interface MessageTracingAccordionProps {
  message: Message;
}
interface Tool {
  name: string;
  tool_query: string;
}

const MessageTracingAccordion: FC<MessageTracingAccordionProps> = ({
  message,
}) => {
  const [open, setOpen] = useState<string | null>("parent-item");

  useEffect(() => {
    if (message.tracingDone) {
      setOpen(null);
    }
  }, [message]);

  return (
    <Accordion
      unstyled
      defaultValue="parent-item"
      value={open}
      transitionDuration={0}
      onChange={() => setOpen((prev) => (prev === null ? "parent-item" : null))}
    >
      <Accordion.Item value="parent-item" className="space-y-[2px]">
        <Accordion.Control
          chevron={open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          className="flex flex-row-reverse items-center gap-2 bg-slate-200 p-2 rounded-md hover:bg-slate-300 border-slate-200 hover:border-slate-400 text-xs text-gray-800"
        >
          {!message.tracingDone ? (
            <span className="animate-pulse text-gray-600">Thinking...</span>
          ) : message.responseTimeMs ? (
            <p>
              Thought for ⏱️{" "}
              <span className="font-medium">
                {formatDurationFromSeconds(message.responseTimeMs)}
              </span>
            </p>
          ) : (
            <p>Thinking Done.</p>
          )}
        </Accordion.Control>

        <Accordion.Panel>
          <div className="space-y-3 p-3 bg-gray-50 rounded border border-gray-200">
            {message.tracing.map((item, index) => (
              <div key={index} className="space-y-2">
                {item.label?.trim() && (
                  <div className="flex items-center space-x-2">
                    {message.streaming ? (
                      <>
                        <Blend
                          size={18}
                          className={`${
                            index === message.tracing.length - 1
                              ? "block animate-spin text-blue-500"
                              : "hidden"
                          }`}
                        />
                        <CircleCheckBig
                          size={18}
                          className={`${
                            index !== message.tracing.length - 1
                              ? "block text-green-600"
                              : "hidden"
                          }`}
                        />
                      </>
                    ) : (
                      <CircleCheckBig size={18} className="text-green-600" />
                    )}
                    <p className="text-gray-900 font-semibold">{item.label}</p>
                  </div>
                )}

                <div className="border-l border-gray-300 pl-2 ml-2 space-y-1">
                  {item.type === "messages" &&
                    ["create_plan", "refine_plan"].includes(item.node) &&
                    item.agent === "Planner" &&
                    typeof item.message === "object" && (
                      <div>
                        {item.message?.steps?.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-gray-700 font-medium text-sm">
                              Steps:
                            </p>
                            <div className="space-y-1">
                              {item.message.steps.map(
                                (step: string, stepIndex: number) => (
                                  <p
                                    key={stepIndex}
                                    className="ml-2 text-sm text-gray-600"
                                  >
                                    {stepIndex + 1}. {step}
                                  </p>
                                )
                              )}
                            </div>
                          </div>
                        )}

                        {item.message?.explanation && (
                          <div className="mt-2">
                            <p className="text-gray-700 font-medium text-sm">
                              Explanation:
                            </p>
                            <p className="ml-2 text-sm text-gray-600">
                              {item.message.explanation}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                  {item.type !== "messages" && (
                    <p className="text-gray-600 text-sm">
                      {typeof item.message === "string"
                        ? item.message
                        : JSON.stringify(item.message, null, 2)}
                    </p>
                  )}

                  {item.tools && item.tools.length > 0 && (
                    <div className="ml-2 space-y-3">
                      {item.tools.map((tool: Tool, toolIndex: number) => (
                        <div
                          key={toolIndex}
                          className="flex items-start space-x-2"
                        >
                          <Shapes
                            size={18}
                            className="text-blue-500 mt-[2px]"
                          />
                          <div className="space-y-1">
                            <p className="inline-block text-gray-700 px-2 py-1 rounded-full bg-gray-200 border border-gray-300 text-xs shadow">
                              Tool:{" "}
                              <span className="font-medium text-gray-900">
                                {tool.name}
                              </span>
                            </p>
                            <p className="text-gray-600 text-xs">
                              <span className="text-gray-800 font-medium">
                                Search query:
                              </span>{" "}
                              {tool.tool_query}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {message.streaming && (
              <div className="pl-4 space-y-2">
                <div className="bg-slate-400 w-4/6 h-2 rounded-lg animate-pulse"></div>
                <div className="bg-slate-400 w-2/6 h-2 rounded-lg animate-pulse"></div>
              </div>
            )}
            <div className="flex items-center justify-end">
              <Button
                variant="default"
                size="compact-xs"
                className="bg-slate-200 rounded-md hover:bg-slate-200 border-slate-200 hover:border-slate-400 text-xs text-gray-700 hover:text-gray-700 font-normal transition"
                onClick={() =>
                  setOpen((prev) => (prev === null ? "parent-item" : null))
                }
              >
                collapse <ChevronUp size={14} className="ml-1" />
              </Button>
            </div>
          </div>
        </Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
};

export default MessageTracingAccordion;
