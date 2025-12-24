import { useState } from "react";
import { Collapse } from "@mantine/core";
import {
  IconChevronDown,
  IconChevronRight,
  IconMessageCircle,
} from "@tabler/icons-react";
import { Folder } from "../../data/folders";
import { Session } from "../../data/sessions";
import SidebarItemRow from "./SidebarItemRow";
import { useNavigate } from "react-router-dom";
import { updateSession } from "../../services/sessionService";
import { notifications } from "@mantine/notifications";
import { renameFolder } from "../../services/folderService";

interface SidebarFolderSectionProps {
  folders: Folder[];
  sessionFolders: Record<string, Session[]>;
  expandedFolders: Record<string, boolean>;
  highlightedFolder: string | null;
  highlightedSessionId: string | null;
  folderRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  toggleFolder: (id: string) => void;
  requestDeleteFolder: (id: string, name: string) => void;
  requestDeleteSession: (id: string, folderId: string) => void;
  setHighlightedFolder: (id: string | null) => void;
  setHighlightedSessionId: (id: string | null) => void;
  onFolderSelect?: (folder: Folder) => void;
  activeNav: string;
  setActiveNav: (val: string) => void;
  searchQuery: string;
  setFolderModalOpened: React.Dispatch<React.SetStateAction<boolean>>;
  handleCreateNewFolderAndSession: (folderID?: string) => Promise<void>;
}

export default function SidebarFolderSection({
  folders,
  sessionFolders,
  expandedFolders,
  highlightedFolder,
  highlightedSessionId,
  folderRefs,
  toggleFolder,
  requestDeleteFolder,
  requestDeleteSession,
  setHighlightedFolder,
  setHighlightedSessionId,
  onFolderSelect,
  activeNav,
  setActiveNav,
  searchQuery,
  setFolderModalOpened,
  handleCreateNewFolderAndSession,
}: SidebarFolderSectionProps) {
  const [renamedFolders, setRenamedFolders] = useState<Record<string, string>>(
    {}
  );
  const [renamedSessions, setRenamedSessions] = useState<
    Record<string, Record<string, string>>
  >({});
  const navigate = useNavigate();

  const handleRenameFolder = async (folderId: string, newName: string) => {
    try {
      await renameFolder(folderId, newName);
      setRenamedFolders((prev) => ({ ...prev, [folderId]: newName }));
      notifications.show({
        title: "Folder renamed",
        message: `Renamed to "${newName}"`,
        color: "green",
      });

      window.dispatchEvent(new CustomEvent("refreshSidebar"));
    } catch (err) {
      console.error("Folder rename failed", err);
      notifications.show({
        title: "Error",
        message: "Failed to rename folder.",
        color: "red",
      });
    }
  };

  const handleRenameSession = async (
    folderId: string,
    sessionId: string,
    newName: string
  ) => {
    try {
      await updateSession(sessionId, newName);
      setRenamedSessions((prev) => ({
        ...prev,
        [folderId]: { ...(prev[folderId] || {}), [sessionId]: newName },
      }));

      notifications.show({
        title: "Session renamed",
        message: `Renamed to "${newName}"`,
        color: "green",
      });

      window.dispatchEvent(new CustomEvent("refreshSidebar"));
    } catch (err) {
      console.error("Rename failed", err);
      notifications.show({
        title: "Error",
        message: "Failed to rename session.",
        color: "red",
      });
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  return (
    <>
      {folders.map((folder) => {
        const sessions = sessionFolders[folder.id] || [];

        const filteredSessions = normalizedQuery
          ? sessions.filter((s) =>
              s.name.toLowerCase().includes(normalizedQuery)
            )
          : sessions;

        if (normalizedQuery && filteredSessions.length === 0) return null;

        const isExpanded = normalizedQuery ? true : expandedFolders[folder.id];
        const displayFolderName = renamedFolders[folder.id] ?? folder.name;

        const lastUsedSessionId = localStorage.getItem("lastUsedSessionId");
        const index = filteredSessions.findIndex(
          (obj) => obj.id === lastUsedSessionId
        );
        if (index > -1) {
          const [item] = filteredSessions.splice(index, 1);
          filteredSessions.unshift(item);
        }

        return (
          <div
            key={folder.id}
            ref={(el) => (folderRefs.current[folder.id] = el)}
            style={{
              marginBottom: 4,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                color: highlightedFolder === folder.id ? "#ffffff" : "#E2E8F0",
                fontWeight: highlightedFolder === folder.id ? 700 : 500,
                transition: "color 0.15s ease",
                marginBottom: 2,
              }}
              onClick={() => {
                onFolderSelect?.(folder);
                toggleFolder(folder.id);
                setHighlightedFolder(folder.id);
                setHighlightedSessionId(null);
                setActiveNav("");
              }}
            >
              <div
                style={{
                  width: 22,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  flexShrink: 0,
                }}
              >
                {isExpanded ? (
                  <IconChevronDown size={18} stroke={2.1} color="#E2E8F0" />
                ) : (
                  <IconChevronRight size={18} stroke={2.1} color="#E2E8F0" />
                )}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <SidebarItemRow
                  label={displayFolderName}
                  isHighlighted={highlightedFolder === folder.id}
                  onRename={(newName) => handleRenameFolder(folder.id, newName)}
                  onDelete={() => requestDeleteFolder(folder.id, folder.name)}
                  onNewChat={() => {
                    setActiveNav("newchat");
                    setHighlightedFolder(folder.id);
                    setHighlightedSessionId(null);
                    // setFolderModalOpened(true);
                    handleCreateNewFolderAndSession(folder.id);
                  }}
                  type="folder"
                />
              </div>
            </div>

            {/* Folder Sessions */}
            <Collapse in={isExpanded}>
              <div
                style={{
                  paddingLeft: 20,
                  marginTop: 0,
                }}
              >
                {filteredSessions.map((session, idx) => {
                  const displaySessionName =
                    renamedSessions[folder.id]?.[session.id] ?? session.name;
                  const isSessionHighlighted =
                    highlightedSessionId === session.id;

                  return (
                    <div
                      key={session.id}
                      style={{
                        marginTop: idx === 0 ? 0 : 2,
                      }}
                    >
                      <SidebarItemRow
                        type="session"
                        label={displaySessionName}
                        icon={<IconMessageCircle size={18} color="#E2E8F0" />}
                        isHighlighted={isSessionHighlighted}
                        onClick={() => {
                          localStorage.setItem("lastUsedSessionId", session.id);
                          setHighlightedSessionId(session.id);
                          const path = location.pathname;
                          if (path.includes("/dashboard/chat/")) {
                            const sessionId = path.split("/dashboard/chat/")[1];

                            if (sessionId === session.id) {
                              setHighlightedFolder(session.folderId);
                            }
                          }

                          setActiveNav("");
                          window.dispatchEvent(
                            new CustomEvent("loadingEvent", {
                              detail: {
                                highlight: "hello",
                              },
                            })
                          );
                          navigate(`/dashboard/chat/${session.id}`);
                        }}
                        onRename={(newName) =>
                          handleRenameSession(folder.id, session.id, newName)
                        }
                        onDelete={() =>
                          requestDeleteSession(session.id, folder.id)
                        }
                        onNewChat={() => {
                          setActiveNav("newchat");
                          setHighlightedFolder(folder.id);
                          setHighlightedSessionId(null);
                          // setFolderModalOpened(true);
                          handleCreateNewFolderAndSession(folder.id);
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </Collapse>
          </div>
        );
      })}
    </>
  );
}
