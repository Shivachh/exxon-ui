import moment from "moment";
import { msalInstance } from "../auth/msalInstance";
import { dataSourceOptions } from "../data/files";
import {
  Message,
  RawChat,
  RichContent,
  RichContentSection,
} from "../data/messages";
import axios from "../utils/axiosInstance";
import { extractJsonObject } from "../utils/extractJsonObject";

function normalizeReference(ref: any): RichContentSection {
  return {
    heading: ref.DocId ?? ref.docId ?? "Document",
    bullets:
      ref.ChunkText || ref.chunkText ? [ref.ChunkText ?? ref.chunkText] : [],
    docId: ref.DocId ?? ref.docId ?? "",
    docPath: ref.DocPath ?? ref.docPath ?? "",
    chunkTitle: ref.ChunkText ?? ref.chunkText ?? "",
    title: ref.Title ?? ref.title ?? "",
    displayTitle: ref.DisplayTitle ?? ref.displayTitle ?? "",
    referenceType: ref.ReferenceType ?? ref.referenceType ?? "Not Considered",
    pageNumber: ref.PageNumber ?? ref.pageNumber ?? 1,
    referenceNumber: ref.ReferenceNumber ?? ref.referenceNumber ?? 0,
  };
}

export async function sendChatMessage(
  sessionId: string,
  message: string
): Promise<Message> {
  try {
    const res = await axios.post(`/queries/${sessionId}/agent_query`, {
      query: message,
    });

    const data: RawChat = res.data.data;

    const cleanedPayload =
      typeof data.response === "string"
        ? data.response
        : "⚠️ No assistant reply received.";

    const hasReferences =
      Array.isArray(data.references) && data.references.length > 0;

    if (hasReferences) {
      const content: RichContent = {
        title: cleanedPayload,
        sections: data.references.map(normalizeReference),
      };

      return {
        id: data.id,
        query: data.query,
        role: "assistant",
        content,
        contentType: "rich",
        tracing: [],
      };
    }

    return {
      id: data.id,
      query: data.query,
      role: "assistant",
      content: cleanedPayload,
      contentType: "markdown",
      tracing: [],
    };
  } catch (error) {
    console.error("Error sending chat message:", error);
    throw new Error("Failed to send message. Please try again.");
  }
}

function streamByChunk(
  text: string,
  callback: (chunk: string) => void,
  delay = 20,
  size = 150
) {
  let i = 0;
  function pushNext() {
    if (i < text.length) {
      callback(text.slice(i, i + size));
      i += size;
      setTimeout(pushNext, delay);
    } else {
      callback("%%STREAM_COMPLETE%%");
    }
  }
  pushNext();
}

// function formatKey(value: string) {
//   if (value === "gp_document") {
//     return "Global Practice Documents (GPs)";
//   } else if (value === "dp_document") {
//     return "Design Practice Documents (DPs)";
//   } else if (value === "jep_document") {
//     return "Joint Execution Procedures (JEPs)";
//   } else {
//     return value;
//   }
// }

function formatKey(value: string) {
  const prefix = value.replace("_document", "").toUpperCase();
  const match = dataSourceOptions.find((option) => option.value === prefix);
  return match ? match.label : value;
}

export function sendChatMessage2(options: {
  sessionId: string;
  chatId: string;
  query: string;
  thinkingCallback?: (stage: any[]) => void;
  streamCallback?: (chunk: string) => void;
  finishCallback?: (data: Record<string, any>) => void;
}): Promise<void> {
  const {
    sessionId,
    chatId,
    query,
    thinkingCallback,
    streamCallback,
    finishCallback,
  } = options;
  return new Promise(async (resolve, reject) => {
    const accounts = msalInstance.getAllAccounts();

    try {
      const result = await msalInstance.acquireTokenSilent({
        scopes: [
          `api://${import.meta.env.VITE_AZURE_CLIENT_ID}/access_as_user`,
        ],
        account: accounts[0],
      });

      const backendUrl = import.meta.env.VITE_BACKEND_API_URL;
      const wsProtocol = backendUrl.startsWith("https") ? "wss" : "ws";

      const wsUrl = `${wsProtocol}://${backendUrl.replace(
        /^https?:\/\//,
        ""
      )}/api/v1/queries/${sessionId}/agent_query/stream`;

      const ws = new WebSocket(wsUrl);

      let step = 0;
      let fullMessage = "";
      let fullThinking: any[] = [];
      let SynthesizerSeen = false;

      ws.onopen = () => {
        console.log("✅ WebSocket connected");
        ws.send(
          JSON.stringify({
            query: query,
            chat_id: chatId,
            token: result.accessToken,
          })
        );
      };

      ws.onmessage = (e) => {
        const parsed = JSON.parse(e.data);
        if (parsed.type === "start") {
        } else if (parsed.type === "messages") {
          let baseLabel = "";
          if (parsed.data?.agent && parsed.data?.agent === "Planner") {
            if (parsed.data?.node && parsed.data?.node === "create_plan") {
              baseLabel = "Creating Initial Plan";
              const last = fullThinking[fullThinking.length - 1];
              if (
                last &&
                last.type === "messages" &&
                last.agent === parsed.data?.agent &&
                last.node === parsed.data?.node
              ) {
              } else {
                fullThinking = [
                  ...fullThinking,
                  {
                    step: ++step,
                    agent: parsed.data?.agent,
                    node: parsed.data?.node,
                    type: parsed.type,
                    label: baseLabel,
                    rawContent: parsed.data?.content || "",

                    message: "",
                  },
                ];
              }
            } else if (
              parsed.data?.node &&
              parsed.data?.node === "refine_plan"
            ) {
              baseLabel = "Refining plan";
              const last = fullThinking[fullThinking.length - 1];
              if (
                last &&
                last.type === "messages" &&
                last.agent === parsed.data?.agent &&
                last.node === parsed.data?.node
              ) {
                last.rawContent =
                  (last.rawContent || "") + (parsed.data?.content || "");
                const parsedObj = extractJsonObject(last.rawContent);
                if (parsedObj) {
                  last.message = parsedObj;
                }
              } else {
                fullThinking = [
                  ...fullThinking,
                  {
                    step: ++step,
                    agent: parsed.data?.agent,
                    node: parsed.data?.node,
                    type: parsed.type,
                    label: baseLabel,
                    rawContent: parsed.data?.content || "",
                    message: extractJsonObject(parsed.data?.content) ?? null,
                  },
                ];
              }
            }
          }
        } else if (parsed.type === "value") {
          if (parsed.data?.agent && parsed.data?.agent === "DataExtractor") {
            if (parsed.data?.node && parsed.data?.node === "graph") {
              let message = "";
              let baseLabel = "";
              let tools: any[] = [];

              if (
                parsed.data?.content?.current_task &&
                parsed.data?.content?.current_task === "task_execution"
              ) {
                baseLabel = "Starting Data Extraction";
                message = parsed.data?.content?.execution_task;
              } else if (
                parsed.data?.content?.current_task &&
                parsed.data?.content?.current_task === "fallback_tool_execution"
              ) {
                baseLabel = "Expanding Search Horizon";
                message =
                  "Planned data sources returned no matching documents. Initiating an extended search across alternative sources";
              } else if (
                parsed.data?.content?.current_task &&
                parsed.data?.content?.current_task === "data_extraction_agent"
              ) {
              } else if (
                parsed.data?.content?.current_task &&
                parsed.data?.content?.current_task ===
                  "data_extraction_tool_execution"
              ) {
                baseLabel = "Connecting to Data Sources";
                message = "";

                if (
                  parsed.data?.content?.tool_call?.tool_calls &&
                  parsed.data?.content?.tool_call?.tool_calls.length > 0
                ) {
                  parsed.data?.content?.tool_call?.tool_calls.forEach(
                    (item: any) => {
                      tools = [
                        ...tools,
                        {
                          name: formatKey(item.name),
                          tool_query: item.args?.user_query,
                          type: item.type,
                        },
                      ];
                    }
                  );
                }
              }

              fullThinking = [
                ...fullThinking,
                {
                  step: ++step,
                  agent: parsed.data?.agent,
                  node: parsed.data?.node,
                  type: parsed.type,
                  label: baseLabel,
                  message: message,
                  tools: tools,
                },
              ];
            }
          }
        } else if (parsed.type === "node_start") {
          if (parsed.data?.agent && parsed.data?.agent === "Master") {
            if (parsed.data?.node && parsed.data?.node === "Replanner") {
              let message = "";
              let baseLabel = "Validating Extracted Data";
              fullThinking = [
                ...fullThinking,
                {
                  step: ++step,
                  agent: parsed.data?.agent,
                  node: parsed.data?.node,
                  type: parsed.type,
                  label: baseLabel,
                  message: message,
                },
              ];
            } else if (
              parsed.data?.node &&
              parsed.data?.node === "Reflection"
            ) {
              let message = "";
              let baseLabel = "Validating Response";
              fullThinking = [
                ...fullThinking,
                {
                  step: ++step,
                  agent: parsed.data?.agent,
                  node: parsed.data?.node,
                  type: parsed.type,
                  label: baseLabel,
                  message: message,
                },
              ];
            }
          } else if (
            parsed.data?.agent &&
            parsed.data?.agent === "ResponseSynthesis"
          ) {
            if (parsed.data?.node && parsed.data?.node === "conversation") {
              let message = "";
              let baseLabel = "";
              if (!SynthesizerSeen) {
                baseLabel = "Generating Draft Response";
                SynthesizerSeen = true;
              } else {
                baseLabel = "Adjusting Draft Response";
              }
              fullThinking = [
                ...fullThinking,
                {
                  step: ++step,
                  agent: parsed.data?.agent,
                  node: parsed.data?.node,
                  type: parsed.type,
                  label: baseLabel,
                  message: message,
                },
              ];
            }
          }
        } else if (parsed.type === "error" || parsed.type === "cancelled") {
          let data = parsed.data;
          ws.close();

          let cleanedPayload =
            data.response || "⚠️ No assistant reply received.";

          if (parsed.type === "cancelled") {
            cleanedPayload = "Connection timed out. Please try again.";
          }

          // let responseId = Date.now().toString();

          let finalResponse = {
            // id: data.id || responseId,
            role: "assistant",
            query: data.query,
            content: cleanedPayload,
            contentType: "markdown",
            tracing: data.thinking_data || [],
            followup_queries: data.followup_queries || [],
            responseTimeMs: data.query_response_time || null,
            status: data.status,
          };
          finishCallback?.(finalResponse);
          resolve();
        } else if (parsed.type === "complete") {
          let data = parsed.data;
          ws.close();

          streamByChunk(data.response, (chunk) => {
            if (chunk !== "%%STREAM_COMPLETE%%") {
              fullMessage += chunk;
              streamCallback?.(fullMessage);
            } else {
              // let responseId = Date.now().toString();

              const cleanedPayload =
                typeof data.response === "string"
                  ? data.response
                  : "⚠️ No assistant reply received.";

              const hasReferences =
                Array.isArray(data.references) && data.references.length > 0;

              if (hasReferences) {
                const content: RichContent = {
                  title: cleanedPayload,
                  sections: data.references.map(normalizeReference),
                };

                let finalResponse = {
                  // id: data.id || responseId,
                  role: "assistant",
                  query: data.query,

                  content,
                  contentType: "rich",
                  tracing: data.thinking_data || [],
                  followup_queries: data.followup_queries || [],
                  responseTimeMs: data.query_response_time || null,
                  status: data.status,
                };

                finishCallback?.(finalResponse);
              } else {
                let finalResponse = {
                  // id: data.id || responseId,
                  role: "assistant",
                  query: data.query,
                  content: cleanedPayload,
                  contentType: "markdown",
                  tracing: data.thinking_data || [],
                  followup_queries: data.followup_queries || [],
                  responseTimeMs: data.query_response_time || null,
                  status: data.status,
                };
                finishCallback?.(finalResponse);
              }
            }
          });

          resolve();
        }

        if (fullThinking.length > 0) {
          thinkingCallback?.(fullThinking);
        }
      };

      ws.onclose = (e) => {
        console.log("🔌 WebSocket closed", e.code, e.reason);

        const cleanedPayload = "⚠️ No assistant reply received.";

        // let responseId = Date.now().toString();

        let finalResponse = {
          // id: responseId,
          role: "assistant",
          query: query,
          content: cleanedPayload,
          contentType: "markdown",
          tracing: [],
          followup_queries: [],
          status: "timeout",
        };

        if (e.code === 4000) {
          finalResponse = {
            ...finalResponse,
            content: "Connection timed out. Please try again.",
          };
          finishCallback?.(finalResponse);
        }
        resolve();

        // finishCallback?.(finalResponse);
      };

      ws.onerror = (err) => {
        console.error("SSE error", err);
        ws.close();
        reject(err);
      };
    } catch (err) {
      console.log("SSE error:------", err);
      reject(err);
    }
  });
}

export async function fetchChatHistory(
  sessionId: string,
  chatSize?: number
): Promise<Message[]> {
  try {
    const res = await axios.get(`/queries/${sessionId}/history`, {
      params: chatSize ? { chat_size: chatSize } : {},
    });

    const data: RawChat[] = res.data?.data ?? [];
    const result: Message[] = [];

    for (const chat of data) {
      if (chat.query) {
        result.push({
          role: "user",
          query: chat.query,
          content: chat.query,
          contentType: "markdown",
          tracing: chat.thinking_data || [],
          tracingDone: true,
        });
      }

      const cleanedPayload =
        chat.status === "timeout"
          ? "Connection timed out. Please try again."
          : chat.response
          ? chat.response
          : "⚠️ No assistant reply received.";

      const hasReferences =
        Array.isArray(chat.references) && chat.references.length > 0;

      if (hasReferences) {
        const content: RichContent = {
          title: cleanedPayload,
          sections: chat.references.map(normalizeReference),
        };

        result.push({
          id: chat.id,
          role: "assistant",
          query: chat.query,
          content,
          contentType: "rich",
          feedback: chat.feedback,
          createdAt: chat.CreatedAt,
          modifiedAt: chat.ModifiedAt,
          responseTimeMs: chat.query_response_time,
          tracing: chat.thinking_data || [],
          tracingDone: true,
          followup_queries: chat.followup_queries || [],
          status: chat.status,
        });
      } else {
        result.push({
          id: chat.id,
          role: "assistant",
          query: chat.query,
          content: cleanedPayload,
          contentType: "markdown",
          feedback: chat.feedback,
          createdAt: chat.CreatedAt,
          modifiedAt: chat.ModifiedAt,
          responseTimeMs: chat.query_response_time,
          tracing: chat.thinking_data || [],
          tracingDone: true,
          followup_queries: chat.followup_queries || [],
          status: chat.status,
        });
      }
    }

    return result;
  } catch (error) {
    console.error("Error fetching chat history:", error);
    throw new Error("Failed to fetch chat history.");
  }
}

export async function sendChatFeedback(
  queryId: string,
  payload: object,
  signal?: AbortSignal
) {
  try {
    const res = await axios.post(
      `/queries/query_feedback/${queryId}`,
      { ...payload },
      { signal }
    );

    return res.data;
  } catch (error: any) {
    if (error.name === "CanceledError") {
      console.warn("Previous feedback request aborted");
    } else {
      console.error("Error sending chat feedback:", error);
    }
    throw error;
  }
}

export async function generateSasUrl(docPath: string): Promise<string> {
  if (!docPath) {
    throw new Error("Missing document path.");
  }

  try {
    const res = await axios.post("/storage/generate_sas_url", null, {
      params: { blob_path: docPath },
    });

    return res.data?.data?.sas_url ?? "";
  } catch (err) {
    console.error("Failed to generate SAS URL:", err);
    throw new Error("Could not generate document URL.");
  }
}

export function normalizeSuperscriptCitations(input: string): string {
  const superscriptMap: Record<string, string> = {
    "⁰": "0",
    "¹": "1",
    "²": "2",
    "³": "3",
    "⁴": "4",
    "⁵": "5",
    "⁶": "6",
    "⁷": "7",
    "⁸": "8",
    "⁹": "9",
  };

  let output = input.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (match) => {
    const normal = match
      .split("")
      .map((c) => superscriptMap[c] ?? "")
      .join("");

    return `<span style="font-size: 12px">[${normal}]</span>`;
  });

  output = output.replace(/<\/span>\s*,\s*<span/g, "</span> <span");
  return output;
}

export function formatDurationFromSeconds(seconds: number): string {
  const d = moment.duration(seconds, "seconds");

  if (seconds < 60) {
    return `${Math.floor(seconds)}s`;
  }

  if (seconds < 3600) {
    return `${Math.floor(d.asMinutes())}m`;
  }

  if (seconds < 86400) {
    return `${Math.floor(d.asHours())}h`;
  }

  return `${Math.floor(d.asDays())}d`;
}
