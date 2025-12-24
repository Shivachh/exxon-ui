import { useRef, useEffect, useState, useMemo } from "react";
import ChatMessage from "./ChatMessage/ChatMessage";
import ChatInput from "./ChatInput";
import {
  citationclickpayload,
  Message,
  Role,
  RolesAndQueries,
} from "../../data/messages";
import { ContextMappings } from "../../data/contexts";
import { Loader, Select } from "@mantine/core";
import { useAuth } from "../../auth/useAuth";
import { Folder } from "../../data/folders";
interface ChatSectionProps {
  messages: Message[];
  folderName: string | null;
  sessionName: string | null;
  folderDetails: Folder | null;
  contextMappings: ContextMappings | null;
  isTyping: boolean;
  onSend: (text: string, id: string) => void;
  onCitationClick: (doc: citationclickpayload) => void;
  handleFeedback: (queryId: string | undefined, payload: any) => void;
  openDocsCount?: number;
  activeDocUrl?: string | null;
  suppressAutoScroll?: boolean;
  loading: boolean;
  chatContainerRef: React.RefObject<HTMLDivElement>;
  chatEndRef: React.RefObject<HTMLDivElement>;
  handleRetry: (msgId: string) => void;
}

export default function ChatSection({
  messages,
  folderName,
  sessionName,
  folderDetails,
  contextMappings,
  isTyping,
  onSend,
  onCitationClick,
  handleFeedback,
  openDocsCount,
  activeDocUrl,
  suppressAutoScroll,
  loading,
  chatContainerRef,
  chatEndRef,
  handleRetry,
}: ChatSectionProps) {
  const { account } = useAuth();

  // const containerRef = useRef<HTMLDivElement>(null);
  const [isScroll, setIsScroll] = useState(false);
  const [text, setText] = useState("");
  const [selectedRole, SetSelectedRole] = useState<Role | null>(null);

  const lastMessage = useMemo(
    () => messages[messages.length - 1] ?? null,
    [messages]
  );

  useEffect(() => {
    if (RolesAndQueries) {
      SetSelectedRole(Object.keys(RolesAndQueries)[0] as Role);
    }
  }, [RolesAndQueries]);

  useEffect(() => {
    setText("");
  }, [selectedRole]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="flex flex-col h-full overflow-hidden relative">
      {loading ? (
        <div className="flex-1 h-full flex items-center justify-center">
          <Loader color="blue" size={40} />
        </div>
      ) : !loading && messages.length === 0 ? (
        <div className="flex-1 flex flex-col h-full">
          <div className="flex items-center justify-end p-2">
            <div className="flex items-center space-x-1">
              <p className="text-sm text-gray-600">Select Role:</p>
              <Select
                placeholder="Select"
                defaultValue={Object.keys(RolesAndQueries)[0]}
                data={Object.keys(RolesAndQueries)}
                onChange={(val) => {
                  if (val && val in RolesAndQueries) {
                    SetSelectedRole(val as Role);
                  }
                }}
                className="w-52"
                classNames={{
                  input:
                    "bg-gray-100 border border-gray-300 text-blue-500 font-semibold",
                  dropdown: "bg-gray-50 text-gray-800 border border-gray-300",
                  option: "hover:bg-blue-500 hover:text-white",
                }}
              />
            </div>
          </div>
          <div className="flex-1 h-full flex items-center justify-center">
            <div className="w-full">
              <div className="max-w-screen-lg mx-auto space-y-4">
                <div className="px-6 space-y-4">
                  <div className="space-y-2">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-[#0b1220] from-0% via-[#0b3d35] via-20% to-[#29C8FF] to-70% bg-clip-text text-transparent">
                      Hi there, {account?.name ? account.name : "User"} <br />{" "}
                      What would you like to know?
                    </h1>

                    <p className="text-sm text-gray-600">
                      Use one of the most common prompts below or use your own
                      to begin
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {selectedRole &&
                      RolesAndQueries[selectedRole].map((item, index) => (
                        <div
                          key={index}
                          className="p-4 rounded-xl bg-stone-50 border border-gray-300 shadow hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition text-black text-sm font-semibold"
                          onClick={() => setText(item)}
                        >
                          {item}
                        </div>
                      ))}
                  </div>
                </div>
                <ChatInput
                  onSend={onSend}
                  disabled={isTyping}
                  text={text}
                  setText={setText}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-full flex-1 flex flex-col overflow-hidden">
          {/* Scrollable chat area */}
          <div
            ref={chatContainerRef}
            className="relative chat-scroll bg-white h-full flex-1 overflow-y-auto px-6 py-4 space-y-4"
          >
            {messages.map((msg, index) => (
              <ChatMessage
                key={index}
                msgIndex={index}
                folderName={folderName}
                sessionName={sessionName}
                folderDetails={folderDetails}
                contextMappings={contextMappings}
                message={msg}
                messages={messages}
                prevMessage={index > 0 ? messages[index - 1] : undefined}
                onCitationClick={onCitationClick}
                handleFeedback={handleFeedback}
                setIsScroll={setIsScroll}
                isLastMessage={!!(lastMessage.id === msg.id)}
                handleRetry={handleRetry}
              />
            ))}
            {!isScroll && <div ref={chatEndRef} />}
          </div>

          {/* Input bar + disclaimer pinned together */}
          <div
            className="space-y-[12px] z-20 flex flex-col bg-white border-t border-t-black pt-2"
            // style={{
            //   backgroundColor: "white",
            //   borderTop: "none",
            //   boxShadow: "none",
            //   paddingTop: "8px",
            // }}
          >
            {/* Input area (same horizontal padding as chat messages) */}
            <div className="px-">
              <ChatInput
                onSend={onSend}
                disabled={isTyping}
                lastMessage={lastMessage}
                text={text}
                setText={setText}
              />
            </div>

            {/* Disclaimer (aligned with input) */}
            <div
              className="px-6"
              style={{
                textAlign: "center",
                fontSize: "12px",
                color: "#555",
                backgroundColor: "white",
                paddingTop: "6px",
                paddingBottom: "10px",
              }}
            >
              <span style={{ color: "#f59e0b", fontWeight: 500 }}>
                Disclaimer:
              </span>{" "}
              Responses are generated by AI and may contain inaccuracies. You
              can verify results with supporting documents.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
