import {
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
} from "react-router-dom";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { useMediaQuery } from "@mantine/hooks";
import { v4 as uuidv4 } from "uuid";
import { Tabs } from "@mantine/core";
import Split from "react-split";
import ChatSection from "../components/chat/ChatSection";
import DocumentSection from "../components/chat/DocumentSection";
import FloatingActions from "../components/chat/FloatingActions";

import {
  fetchChatHistory,
  sendChatFeedback,
  sendChatMessage,
  sendChatMessage2,
} from "../services/chatService";
import { getFolderById } from "../services/folderService";
import { fetchSessionById } from "../services/sessionService";

import { showNotification } from "@mantine/notifications";
import { Folder } from "../data/folders";
import { FeedbackPayloadType, Message } from "../data/messages";
import { DocumentTab } from "../components/common/DocumentViewer";
import {
  generateContextTags,
  mapSessionContextToMappings,
} from "../utils/contextUtils";
import { ContextMappings, HierarchicalOption } from "../data/contexts";
import { fetchEquipmentClass } from "../services/contextService";
import { truncateEnd } from "../utils/chatHelpers";
import { CircleArrowDown } from "lucide-react";

const ChatPage = () => {
  const { sessionId: rawSessionId } = useParams();
  const sessionId = rawSessionId ?? "";
  const { state } = useLocation();
  const outlet = useOutletContext<{
    setBreadcrumbs?: (crumbs: { label: string; path?: string }[]) => void;
  }>();
  const setBreadcrumbs = outlet?.setBreadcrumbs;
  const navigate = useNavigate();

  const isSmallScreen = useMediaQuery("(max-width: 768px)");
  const [activeTab, setActiveTab] = useState<string | null>("chat");
  const [loading, setLoading] = useState<boolean>(true);

  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [folderName, setFolderName] = useState<string | null>(null);
  const [sessionName, setSessionName] = useState<string | null>(null);
  const [folderDetails, setFolderDetails] = useState<Folder | null>(null);
  const [openDocs, setOpenDocs] = useState<DocumentTab[]>([]);
  const [activeDocUrl, setActiveDocUrl] = useState<string | null>(null);
  const [suppressAutoScroll, setSuppressAutoScroll] = useState(false);
  const [, forceUpdate] = useReducer((x) => x + 1, 0);
  const [pendingScroll, setPendingScroll] = useState<{
    index: number;
    key: number;
  } | null>(null);
  const feedbackAbortControllerRef = useRef<Map<string, AbortController>>(
    new Map()
  );
  const [inputHeight, setInputHeight] = useState(60);
  const chatInputRef = useRef<HTMLDivElement | null>(null);
  const [contextMappings, setContextMappings] =
    useState<ContextMappings | null>(null);
  const initialMessage = state?.initialMessage;
  const [equipmentTree, setEquipmentTree] = useState<HierarchicalOption[]>([]);
  const [pageNumbers, setPageNumbers] = useState<Record<string, number | null>>(
    {}
  );

  const [showScrollButton, setShowScrollButton] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [chatId, setChatId] = useState<string>("");

  const forceRerender = useForceRerender();

  const lastMessage = useMemo(
    () => messages[messages.length - 1] ?? null,
    [messages]
  );

  useLayoutEffect(() => {
    if (chatInputRef.current) {
      const observer = new ResizeObserver((entries) => {
        for (let entry of entries) {
          setInputHeight(entry.contentRect.height);
        }
      });
      observer.observe(chatInputRef.current);

      return () => observer.disconnect();
    }
  }, []);

  useEffect(() => {
    fetchEquipmentClass().then((res) => {
      if (Array.isArray(res)) setEquipmentTree(res);
    });
  }, []);

  useEffect(() => {
    setOpenDocs([]);
    setActiveDocUrl(null);
  }, [sessionId]);

  useEffect(() => {
    const key = `emassist-docs-${sessionId}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as DocumentTab[];
        if (parsed.length > 0) {
          setOpenDocs(parsed);
          setActiveDocUrl(parsed[parsed.length - 1].url);
        }
      } catch {
        console.warn("Failed to parse stored tabs.");
      }
    }
  }, [sessionId]);

  useEffect(() => {
    const key = `emassist-docs-${sessionId}`;
    localStorage.setItem(key, JSON.stringify(openDocs));
  }, [openDocs, sessionId]);

  useEffect(() => {
    if (!sessionId) {
      navigate("/dashboard", { replace: true });
      return;
    }
    fetchSessionAndFolder();
  }, [sessionId]);

  useEffect(() => {
    if (initialMessage && sessionId) {
      const userMsg: Message = {
        role: "user",
        query: initialMessage,
        content: initialMessage,
        contentType: "markdown",
        tracing: [],
      };
      setMessages((prev) => [...prev, userMsg]);

      const id = uuidv4();
      handleSendMessage(initialMessage, id);
    }
  }, [initialMessage, sessionId]);

  // useEffect(() => {
  //   if (pendingScroll != null) {
  //     const { index } = pendingScroll;
  //     const id = requestAnimationFrame(() => {
  //       requestAnimationFrame(() => {
  //         const el = document.getElementById(`chat-msg-${index}`);
  //         if (el) {
  //           el.scrollIntoView({ behavior: "smooth", block: "center" });
  //         }
  //         // setSuppressAutoScroll(false);
  //         setPendingScroll(null);
  //       });
  //     });
  //     return () => cancelAnimationFrame(id);
  //   }
  // }, [pendingScroll, openDocs, activeDocUrl]);

  useEffect(() => {
    const handleCustomEvent = (event: CustomEvent) => {
      setLoading(true);
    };

    window.addEventListener("loadingEvent", handleCustomEvent as EventListener);

    return () => {
      window.removeEventListener(
        "loadingEvent",
        handleCustomEvent as EventListener
      );
    };
  }, []);

  const fetchSessionAndFolder = async () => {
    localStorage.removeItem(`emassist-docs-${sessionId}`);
    setOpenDocs([]);
    setActiveDocUrl(null);

    try {
      const session = await fetchSessionById(sessionId);
      setContextMappings(
        session.contextMappings ??
          (session.context
            ? mapSessionContextToMappings(session.context)
            : null)
      );

      if (!session?.folderId) throw new Error("Session not found");

      setSessionName(session.name ?? "Untitled Session");

      const userMessages: Message[] = [];
      for (const query of session.queries || []) {
        if (query.payload) {
          userMessages.push({
            role: "user",
            query: query.payload,
            content: query.payload,
            contentType: "markdown",
            tracing: [],
          });
        }
      }

      const assistantMessages = (await fetchChatHistory(sessionId)).map(
        (msg) => {
          const createdAt = (msg as any).CreatedAt ?? msg.createdAt;
          const modifiedAt = (msg as any).ModifiedAt ?? msg.modifiedAt;

          let responseTimeMs: number | undefined = undefined;
          if (msg.responseTimeMs) {
            responseTimeMs = msg.responseTimeMs;
          }

          if (msg.contentType === "rich" && typeof msg.content !== "string") {
            msg.content.sections = msg.content.sections.map((section: any) => ({
              docId: section.DocId ?? section.doc_id ?? section.docId ?? "",
              docPath:
                section.DocPath ?? section.doc_path ?? section.docPath ?? "",
              chunkTitle:
                section.ChunkText ??
                section.chunk_text ??
                section.chunkTitle ??
                "",
              pageNumber:
                section.PageNumber ??
                section.page_number ??
                section.pageNumber ??
                1,
              title: section.Title ?? section.title ?? "",
              displayTitle: section.DisplayTitle ?? section.displayTitle ?? "",
              referenceType:
                section.ReferenceType ??
                section.referenceType ??
                "Not Considered",
              referenceNumber:
                section.ReferenceNumber ?? section.referenceNumber ?? undefined,
              heading:
                section.Heading ??
                section.heading ??
                section.Title ??
                section.title ??
                "",
            }));
          }

          return {
            ...msg,
            createdAt,
            modifiedAt,
            responseTimeMs,
          };
        }
      );

      const mergedMessages: Message[] = [];
      const maxLen = Math.max(userMessages.length, assistantMessages.length);
      for (let i = 0; i < maxLen; i++) {
        if (userMessages[i]) mergedMessages.push(userMessages[i]);
        if (assistantMessages[i]) mergedMessages.push(assistantMessages[i]);
      }

      setMessages(mergedMessages);

      const folder = await getFolderById(session.folderId);
      setFolderDetails(folder);
      setFolderName(folder?.name ?? "Untitled Folder");
      setBreadcrumbs?.([
        { label: "My Folders" },
        { label: folder?.name ?? "Untitled Folder" },
        { label: session.name ?? "Untitled Session" },
      ]);
    } catch (err) {
      showNotification({
        title: "Invalid Session",
        message: "We couldn't load this session. Redirecting to dashboard.",
        color: "red",
      });
      navigate("/dashboard", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (
    text: string,
    id: string,
    retryQuery?: boolean
  ) => {
    if (!sessionId || !text.trim()) return;
    setIsTyping(true);

    const userQuery = text.trim();
    const userMessage: Message = {
      role: "user",
      query: userQuery,
      content: userQuery,
      contentType: "markdown",
      tracing: [],
    };

    setChatId(id);

    setMessages((prev) => {
      const base = retryQuery ? prev.slice(0, -2) : prev;

      return [
        ...base,
        userMessage,
        {
          id: id,
          query: userQuery,
          role: "assistant",
          content: "",
          contentType: "typing",
          tracing: [],
        },
      ];
    });

    setError(null);
    const startTime = performance.now();

    try {
      await sendChatMessage2({
        sessionId,
        chatId: id,
        query: userQuery,
        thinkingCallback: (think) => {
          setMessages((prevLogs) => {
            if (prevLogs.length === 0) return prevLogs;

            return prevLogs.map((log) =>
              log.id === id && log.role === "assistant"
                ? {
                    ...log,
                    streaming: true,
                    content: "",
                    contentType: "markdown",
                    tracing: think,
                  }
                : log
            );
          });
        },

        streamCallback: (text) => {
          setMessages((prevLogs) => {
            if (prevLogs.length === 0) return prevLogs;

            return prevLogs.map((log) =>
              log.id === id && log.role === "assistant"
                ? {
                    ...log,
                    content: text,
                    contentType: "markdown",
                    streaming: false,
                    tracingDone: true,
                  }
                : log
            );
          });
        },
        finishCallback: (data) => {
          const endTime = performance.now();
          const responseTimeMs = Math.floor((endTime - startTime) / 1000);

          setMessages((prevLogs) => {
            if (prevLogs.length === 0) return prevLogs;

            return prevLogs.map((log) =>
              log.id === id && log.role === "assistant"
                ? {
                    ...log,
                    // id: data.id,
                    role: data.role,
                    content: data.content,
                    contentType: data.contentType,
                    streaming: false,
                    tracingDone: true,
                    followup_queries: data.followup_queries || [],
                    responseTimeMs: data.responseTimeMs || responseTimeMs,
                    status: data.status,
                  }
                : log
            );
          });
        },
      });
    } catch {
      const endTime = performance.now();
      const responseTimeMs = Math.floor((endTime - startTime) / 1000);
      setMessages((prevLogs) => {
        if (prevLogs.length === 0) return prevLogs;

        return prevLogs.map((log) =>
          log.id === id && log.role === "assistant"
            ? {
                ...log,
                id: Date.now().toString(),
                role: "assistant",
                content: "⚠️ No assistant reply received.",
                contentType: "markdown",
                responseTimeMs,
                streaming: false,
                tracingDone: true,
                tracing: [],
              }
            : log
        );
      });

      setError("Failed to send message.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleRetry = (msgId: string) => {
    const match = messages.find((item: Message) => item.id === msgId);
    if (match) {
      handleSendMessage(match?.query, msgId, true);
    }
  };

  const handleOpenDoc = (doc: {
    url?: string;
    docPath: string;
    pageNumber?: number;
    title?: string;
    msgIndex?: number;
  }) => {
    const { url, docPath, title, msgIndex, pageNumber = 1 } = doc;

    // Construct viewer URL with page param
    const pdfUrl = `${url}#page=${pageNumber}`;
    const fallback = decodeURIComponent(docPath.split("/").pop() || "Document");
    const fullTitle = `${title || fallback} (p. ${pageNumber})`;

    if (typeof msgIndex === "number") {
      // setSuppressAutoScroll(true);
      // setPendingScroll({ index: msgIndex, key: Date.now() });
    }

    setOpenDocs((prev) => {
      const existing = prev.find((d) => d.docPath === docPath);
      if (existing) {
        setActiveDocUrl(existing.url);
        setPageNumbers((prev) => ({ ...prev, [docPath]: pageNumber }));
        return prev;
      }

      const updated =
        prev.length >= 5
          ? [
              {
                url: pdfUrl,
                docPath,
                title: truncateEnd(fullTitle, 50),
                fullTitle,
              },
            ]
          : [
              ...prev,
              {
                url: pdfUrl,
                docPath,
                title: truncateEnd(fullTitle, 50),
                fullTitle,
              },
            ];

      localStorage.setItem(
        `emassist-docs-${sessionId}`,
        JSON.stringify(updated)
      );

      setActiveDocUrl(pdfUrl);
      setPageNumbers((prev) => ({ ...prev, [docPath]: pageNumber }));
      return updated;
    });

    if (isSmallScreen) setActiveTab("document");
  };

  const handleCloseDoc = (url: string) => {
    setOpenDocs((prev) => {
      const filtered = prev.filter((doc) => doc.url !== url);
      const newActive = filtered[filtered.length - 1]?.url ?? null;
      setActiveDocUrl(newActive);
      return filtered;
    });
  };

  const handleSwitchDoc = (url: string) => setActiveDocUrl(url);

  const handleFeedback = async (
    queryId: string | undefined,
    payload: FeedbackPayloadType
  ) => {
    if (!queryId) return;
    const existingController = feedbackAbortControllerRef.current.get(queryId);
    if (existingController) existingController.abort();
    const controller = new AbortController();
    feedbackAbortControllerRef.current.set(queryId, controller);

    setMessages((prev) =>
      prev.map((val) =>
        val.id === queryId
          ? { ...val, feedback: { ...val.feedback, ...payload } }
          : val
      )
    );

    try {
      const res = await sendChatFeedback(queryId, payload, controller.signal);
      if (res.status !== "success") {
        showNotification({
          title: "Feedback submission failed",
          message: "We couldn't update your feedback. Please try again!",
          color: "red",
        });
      }
      return res;
    } catch (error) {
      console.error("Feedback API failed:", error);
    } finally {
      feedbackAbortControllerRef.current.delete(queryId);
    }
  };

  useLayoutEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const isAtBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight <
        50;
      setShowScrollButton(!isAtBottom);
    };

    container.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => container.removeEventListener("scroll", handleScroll);
  }, [loading]);

  return (
    <div className="h-full flex flex-col flex-1 w-full overflow-hidden bg-white">
      <div className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
        {!isSmallScreen ? (
          <Split
            className="h-full flex flex-1 bg-white"
            sizes={openDocs.length > 0 ? [65, 35] : [100, 0]}
            minSize={[300, openDocs.length > 0 ? 300 : 0]}
            gutterSize={openDocs.length > 0 ? 6 : 0}
          >
            {/* Chat section (left side) */}
            <div className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
              <ChatSection
                messages={messages}
                folderName={folderName}
                contextMappings={contextMappings}
                sessionName={sessionName}
                folderDetails={folderDetails}
                isTyping={isTyping}
                onSend={handleSendMessage}
                onCitationClick={handleOpenDoc}
                handleFeedback={handleFeedback}
                openDocsCount={openDocs.length}
                activeDocUrl={activeDocUrl}
                suppressAutoScroll={suppressAutoScroll}
                loading={loading}
                // showScrollButton={showScrollButton}
                chatContainerRef={chatContainerRef}
                chatEndRef={chatEndRef}
                handleRetry={handleRetry}
              />
              {lastMessage &&
                (lastMessage.contentType === "typing" ||
                  !lastMessage.streaming) && (
                  <div
                    style={{
                      position: "absolute",
                      bottom: `${
                        showScrollButton &&
                        lastMessage.followup_queries &&
                        lastMessage.followup_queries?.length > 0
                          ? inputHeight + 110
                          : showScrollButton
                          ? inputHeight + 70
                          : inputHeight + 20
                      }px`,
                      left: "50%",
                      transform: "translateX(-50%)",
                      zIndex: 10,
                      transition: "all 0.3s ease-in-out",
                      display: !loading ? "block" : "none",
                    }}
                    // className={`absolute left-1/2 -translate-x-1/2 transition-all duration-300 ease-in-out z-10 ${
                    //   showScrollButton
                    //     ? `bottom-${inputHeight + 10}`
                    //     : `bottom-${inputHeight + -10}`
                    // }`}
                  >
                    <CircleArrowDown
                      size={35}
                      className="text-white rounded-full bg-blue-500 cursor-pointer"
                      onClick={() => {
                        chatEndRef.current?.scrollIntoView({
                          behavior: "smooth",
                        });
                      }}
                    />
                  </div>
                )}

              <FloatingActions
                sessionId={sessionId}
                messages={messages}
                onFeedback={handleFeedback}
                folderName={folderName}
                timestamp={new Date().toLocaleString()}
                contextTags={
                  folderDetails && contextMappings
                    ? generateContextTags(
                        folderDetails,
                        contextMappings,
                        equipmentTree
                      )
                    : []
                }
                inputHeight={inputHeight}
              />
            </div>

            {/* Document viewer (right side) */}
            <div className="flex flex-col min-w-0 h-full min-h-0 bg-white">
              {openDocs.length > 0 && activeDocUrl && (
                <DocumentSection
                  key={`${openDocs
                    .map((d) => d.docPath)
                    .join(",")}-${activeDocUrl}`}
                  openDocs={openDocs}
                  activeDocUrl={activeDocUrl}
                  onClose={handleCloseDoc}
                  onSwitch={handleSwitchDoc}
                  pageNumber={
                    pageNumbers[
                      openDocs.find((d) => d.url === activeDocUrl)?.docPath ||
                        ""
                    ] ?? 1
                  }
                  setPageNumber={(p) => {
                    const active = openDocs.find((d) => d.url === activeDocUrl);
                    if (active)
                      setPageNumbers((prev) => ({
                        ...prev,
                        [active.docPath]: p,
                      }));
                  }}
                />
              )}
            </div>
          </Split>
        ) : (
          <Tabs />
        )}
      </div>
    </div>
  );
};

export default ChatPage;

function useForceRerender() {
  const [, setTick] = useState(0);
  return () => setTick((t) => t + 1);
}
