import { useEffect, useRef, useState } from "react";
import {
  useNavigate,
  useLocation,
  Outlet,
  useOutletContext,
} from "react-router-dom";
import { Flex, Box } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { notifications, showNotification } from "@mantine/notifications";
import moment from "moment-timezone";
import FolderSelectModal from "./FolderSelectModal";
import ConfirmDeleteModal from "./common/ConfirmDeleteModal";

import { Folder, Folder as FolderType } from "../data/folders";
import {
  fetchAllFolders,
  deleteFolder as deleteFolderAPI,
  fetchFolderMetadata,
  createFolder,
  generateTimeStamp,
} from "../services/folderService";
import {
  createSession,
  deleteSession,
  fetchSessionById,
  mapSessionFromApi,
} from "../services/sessionService";
import {
  deleteSessionFromStorage,
  saveSessionToStorage,
} from "../utils/sessionStorage";
import { Session } from "../data/sessions";
import FoldersSidebar from "./sidebar/FoldersSidebar";
import { Breadcrumb } from "../data/dashboard";

export default function SidebarLayout() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allFolders, setAllFolders] = useState<FolderType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [loadingNewChat, setLoadingNewChat] = useState<boolean>(false);
  const [createNewChat, setCreateNewChat] = useState<boolean>(false);

  const [expandedFolders, setExpandedFolders] = useState<
    Record<string, boolean>
  >({});
  const [highlightedFolder, setHighlightedFolder] = useState<string | null>(
    null
  );
  const [highlightedSessionId, setHighlightedSessionId] = useState<
    string | null
  >(null);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [localSessionFolders, setLocalSessionFolders] = useState<
    Record<string, Session[]>
  >({});
  const [pendingDelete, setPendingDelete] = useState<{
    type: "folder" | "session";
    id: string;
    name?: string;
    folderId?: string;
  } | null>(null);

  const [showFoldersSidebar, setShowFoldersSidebar] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const folderRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const sessionFoldersRef = useRef<Record<string, Session[]>>({});
  const sidebarRef = useRef<HTMLDivElement | null>(null);
  const { setBreadcrumbs } = useOutletContext<{
    setBreadcrumbs: (crumbs: Breadcrumb[]) => void;
  }>();
  const [folderModalOpened, setFolderModalOpened] = useState(false);

  const getInitialNav = () => {
    if (location.pathname.includes("/dashboard/chat/")) return "";
    if (location.pathname.includes("/dashboard/context-setup")) return "";
    if (location.pathname.includes("/dashboard")) return "home";
    return "home";
  };
  const [activeNav, setActiveNav] = useState<string>(getInitialNav());

  useEffect(() => {
    if (location.pathname.includes("/dashboard/chat/")) {
      setActiveNav("");
    } else if (location.pathname.includes("/dashboard/context-setup")) {
      setActiveNav("newchat");
    } else if (location.pathname === "/dashboard") {
      setActiveNav("home");
    } else {
      setActiveNav("");
    }
  }, [location.pathname]);

  const syncHighlightWithUrl = (sessionId: string) => {
    const folderId = Object.keys(sessionFoldersRef.current).find((fid) =>
      sessionFoldersRef.current[fid]?.some((s) => s.id === sessionId)
    );
    if (folderId) {
      setExpandedFolders((prev) => ({ ...prev, [folderId]: true }));
      setHighlightedSessionId(sessionId);
      setHighlightedFolder(folderId);
    }
  };

  useEffect(() => {
    const path = location.pathname;
    if (path.includes("/dashboard/chat/")) {
      const sessionId = path.split("/dashboard/chat/")[1];
      if (sessionId) {
        setHighlightedSessionId(sessionId);
        // setHighlightedFolder(null);
      }
    } else {
      setHighlightedSessionId(null);
      // setHighlightedFolder(null);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (
      highlightedSessionId &&
      Object.keys(sessionFoldersRef.current).length > 0
    ) {
      syncHighlightWithUrl(highlightedSessionId);
    }
  }, [highlightedSessionId, localSessionFolders]);

  useEffect(() => {
    const lastUsed = localStorage.getItem("lastUsedFolderId");
    if (!location.pathname.endsWith("/dashboard")) {
      loadFolders(lastUsed);
    } else {
      loadFolders(null);
      setHighlightedFolder(null);
      setHighlightedSessionId(null);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (location.pathname === "/dashboard") {
      setHighlightedFolder(null);
      setHighlightedSessionId(null);
    }
  }, [location.pathname]);

  useEffect(() => {
    const handleRefreshSidebar = (e: CustomEvent) => {
      const id = e.detail?.highlight;
      if (id) {
        setHighlightedFolder(id);
        setExpandedFolders((prev) => ({ ...prev, [id]: true }));
        localStorage.setItem("lastUsedFolderId", id);
        setTimeout(() => loadFolders(id), 500);
        loadFolders(id);
      } else {
        loadFolders();
      }
    };

    window.addEventListener(
      "refreshSidebar",
      handleRefreshSidebar as EventListener
    );
    return () => {
      window.removeEventListener(
        "refreshSidebar",
        handleRefreshSidebar as EventListener
      );
    };
  }, []);

  const loadFolders = async (highlightCandidate?: string | null) => {
    setLoading(true);
    try {
      const [sessionMap, folderList] = await Promise.all([
        fetchAllFolders(),
        fetchFolderMetadata(),
      ]);

      const mappedSessionMap: Record<string, Session[]> = Object.fromEntries(
        Object.entries(sessionMap).map(([folderId, sessions]) => [
          folderId,
          sessions.map(mapSessionFromApi),
        ])
      );

      const folderMap = Object.fromEntries(folderList.map((f) => [f.id, f]));

      const sorted = Object.entries(mappedSessionMap)
        .sort(([, aSessions], [, bSessions]) => {
          const aLatest = aSessions.reduce(
            (latest, s) =>
              Math.max(latest, new Date(s.createdAt || 0).getTime()),
            0
          );
          const bLatest = bSessions.reduce(
            (latest, s) =>
              Math.max(latest, new Date(s.createdAt || 0).getTime()),
            0
          );
          return bLatest - aLatest;
        })
        .map(
          ([folderId]) =>
            folderMap[folderId] ?? {
              id: folderId,
              name: folderId,
              userId: "",
              projectName: "",
              projectType: "",
              location: "",
              pbsLevel1: "",
              pbsLevel2: "",
              sabLevel1: 0,
              sabLevel2: 0,
              ecLevel1: [],
              ecLevel2: [],
              emcapsStage: "",
              createdAt: new Date().toISOString(),
              modifiedAt: new Date().toISOString(),
            }
        );

      setAllFolders(sorted);
      setLocalSessionFolders(mappedSessionMap);
      sessionFoldersRef.current = mappedSessionMap;

      if (highlightCandidate) {
        setHighlightedFolder(highlightCandidate);
        setExpandedFolders((prev) => ({ ...prev, [highlightCandidate]: true }));
      }
    } catch (err) {
      console.error("Failed to fetch folders", err);
      setAllFolders([]);
    } finally {
      setLoading(false);
    }
  };

  const requestDeleteFolder = (folderId: string, name: string) => {
    setPendingDelete({ type: "folder", id: folderId, name });
    setConfirmModalOpen(true);
  };

  const requestDeleteSession = (sessionId: string, folderId: string) => {
    setPendingDelete({ type: "session", id: sessionId, folderId });
    setConfirmModalOpen(true);
  };

  const confirmDeletion = async () => {
    if (!pendingDelete) return;
    const { type, id, folderId } = pendingDelete;

    try {
      if (type === "folder" && id) {
        await deleteFolderAPI(id);
        if (
          location.pathname.includes("/context") &&
          localStorage.getItem("lastUsedFolderId") === id
        ) {
          localStorage.removeItem("lastUsedFolderId");
          navigate("/dashboard");
        }
        notifications.show({
          title: "Deleted",
          message: "Folder deleted.",
          color: "green",
        });
      }

      if (type === "session" && id && folderId) {
        await deleteSession(id);
        if (location.pathname.includes(id)) {
          navigate("/dashboard", { replace: true });
        }
        deleteSessionFromStorage(id);
        notifications.show({
          title: "Deleted",
          message: "Session deleted.",
          color: "green",
        });
      }

      await loadFolders();
    } catch (err) {
      console.error("Delete error", err);
      notifications.show({
        title: "Error",
        message: "Failed to delete.",
        color: "red",
      });
    } finally {
      setPendingDelete(null);
      setConfirmModalOpen(false);
    }
  };

  const sortedFolders = [...allFolders].sort((a, b) => {
    const aSessions = Array.isArray(localSessionFolders[a.id])
      ? localSessionFolders[a.id]
      : [];
    const bSessions = Array.isArray(localSessionFolders[b.id])
      ? localSessionFolders[b.id]
      : [];
    const aLatest = aSessions.reduce(
      (latest, s) => Math.max(latest, new Date(s.createdAt || 0).getTime()),
      0
    );
    const bLatest = bSessions.reduce(
      (latest, s) => Math.max(latest, new Date(s.createdAt || 0).getTime()),
      0
    );
    return bLatest - aLatest;
  });

  const handleCreateNewFolderAndSession = async (folderID?: string) => {
    const timeStamp = generateTimeStamp();

    let newFolderName = "Unsorted";
    const newSessionName = timeStamp;

    try {
      // const trimmedNewName = newFolderName;
      // const isCreatingNew = !selectedFolderId && !!trimmedNewName;

      let folderExists;

      if (folderID) {
        folderExists = allFolders.find((f) => f.id === folderID);
      } else {
        setLoadingNewChat(true);
        folderExists = allFolders.find(
          (f) => f.name.toLowerCase() === newFolderName.toLowerCase()
        );
      }

      let finalFolder: Folder | null = null;

      if (folderExists) {
        finalFolder = folderExists;
        newFolderName = finalFolder.name;
      } else {
        finalFolder = await createFolder({
          name: newFolderName,
          location: "",
          pbsLevel1: "",
          pbsLevel2: "",
          sabLevel1: -1,
          sabLevel2: -1,
          ecLevel1: [],
          ecLevel2: [],
          emcapsStage: "",
          projectName: "",
          projectType: "",
        });
      }

      if (!finalFolder) {
        return;
      }

      const session = await createSession(finalFolder.id, newSessionName);
      if (!session?.id) throw new Error("Session not returned");

      saveSessionToStorage(
        session.id,
        finalFolder.name ?? "Untitled",
        finalFolder.projectName
      );
      localStorage.setItem("lastUsedFolderName", finalFolder.name || "");
      localStorage.setItem("lastUsedSessionId", session.id);

      const hydrated = await fetchSessionById(session.id);

      window.dispatchEvent(
        new CustomEvent("refreshSidebar", {
          detail: {
            highlight: finalFolder.id,
            session: hydrated,
          },
        })
      );

      showNotification({
        title: "Successful!",
        message: "Created new session.",
        color: "green",
      });

      window.dispatchEvent(
        new CustomEvent("loadingEvent", {
          detail: {
            highlight: "hello",
          },
        })
      );

      navigate(`/dashboard/chat/${session.id}`, {
        state: { initialMessage: "" },
      });

      localStorage.setItem("selectedFolder", newFolderName);
      sessionStorage.setItem("selected-folder-name", newFolderName);
      localStorage.setItem("lastUsedFolderName", newFolderName);
      window.dispatchEvent(
        new CustomEvent("refreshSidebar", {
          detail: { highlight: newFolderName },
        })
      );
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        "Something went wrong! Please try again.";

      setError(message);
    } finally {
      setLoadingNewChat(false);
      setCreateNewChat(false);
    }
  };

  useEffect(() => {
    if (createNewChat) {
      handleCreateNewFolderAndSession();
    }
  }, [createNewChat]);

  return (
    <Flex
      style={{
        flex: 1,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#0D1117",
      }}
    >
      {!isMobile && showFoldersSidebar && (
        <Box
          // style={{
          //   flex: "0 0 280px", // ✅ fixed width for sidebar
          //   height: "100%", // ✅ fill layout height
          //   overflowY: "auto", // ✅ allow internal scroll
          //   overflowX: "hidden",
          // }}
          className="border-r border-r-gray-800"
        >
          <FoldersSidebar
            showFoldersSidebar={true}
            sidebarRef={sidebarRef}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            sortedFolders={sortedFolders}
            localSessionFolders={localSessionFolders}
            expandedFolders={expandedFolders}
            highlightedFolder={highlightedFolder}
            activeNav={activeNav}
            setActiveNav={setActiveNav}
            folderRefs={folderRefs}
            toggleFolder={(id) =>
              setExpandedFolders((prev) => ({ ...prev, [id]: !prev[id] }))
            }
            requestDeleteFolder={requestDeleteFolder}
            requestDeleteSession={requestDeleteSession}
            highlightedSessionId={highlightedSessionId}
            setHighlightedFolder={setHighlightedFolder}
            setHighlightedSessionId={setHighlightedSessionId}
            onClose={() => setShowFoldersSidebar(false)}
            onFolderSelect={(folder) => {
              if (folder.name === "Home") {
                setBreadcrumbs([{ label: "Home" }]);
              } else {
                setBreadcrumbs([{ label: folder.name ?? "Untitled Folder" }]);
              }
            }}
            loading={loading}
            setFolderModalOpened={setFolderModalOpened}
            setCreateNewChat={setCreateNewChat}
            loadingNewChat={loadingNewChat}
            handleCreateNewFolderAndSession={handleCreateNewFolderAndSession}
          />
        </Box>
      )}

      {/* <Box
        style={{
          width: "0.5px",
          backgroundColor: "#FFFFFF",
          opacity: 1,
          flexShrink: 0,
        }}
      /> */}

      <Box
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        <Outlet context={{ setBreadcrumbs }} />
      </Box>

      {isMobile && (
        <FoldersSidebar
          showFoldersSidebar={showFoldersSidebar}
          sidebarRef={sidebarRef}
          searchQuery={searchQuery}
          activeNav={activeNav}
          setActiveNav={setActiveNav}
          setSearchQuery={setSearchQuery}
          sortedFolders={sortedFolders}
          localSessionFolders={localSessionFolders}
          expandedFolders={expandedFolders}
          highlightedFolder={highlightedFolder}
          folderRefs={folderRefs}
          toggleFolder={(id) =>
            setExpandedFolders((prev) => ({ ...prev, [id]: !prev[id] }))
          }
          requestDeleteFolder={requestDeleteFolder}
          requestDeleteSession={requestDeleteSession}
          highlightedSessionId={highlightedSessionId}
          setHighlightedFolder={setHighlightedFolder}
          setHighlightedSessionId={setHighlightedSessionId}
          onClose={() => setShowFoldersSidebar(false)}
          onFolderSelect={(folder) => {
            setBreadcrumbs([
              { label: "My Folders" },
              { label: folder.name ?? "Untitled Folder" },
            ]);
          }}
          loading={loading}
          setFolderModalOpened={setFolderModalOpened}
          setCreateNewChat={setCreateNewChat}
          loadingNewChat={loadingNewChat}
          handleCreateNewFolderAndSession={handleCreateNewFolderAndSession}
        />
      )}

      {/* <FolderSelectModal
        opened={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={(folder) => {
          localStorage.setItem("lastUsedFolderId", folder.id);
          navigate("/dashboard/context-setup", { state: { folder } });
        }}
        highlightedFolder={highlightedFolder}
      /> */}

      {/* <FolderSelectModal
        opened={folderModalOpened}
        onClose={() => setFolderModalOpened(false)}
        onConfirm={(folder) => {
          setFolderModalOpened(false);
          setActiveNav("newchat");
          setHighlightedFolder(folder.id);
          setHighlightedSessionId(null);
          localStorage.setItem("lastUsedFolderId", folder.id);
          window.dispatchEvent(
            new CustomEvent("refreshSidebar", {
              detail: { highlight: folder.id },
            })
          );
          // navigate("/dashboard/context-setup", { state: { folder } });
        }}
        highlightedFolder={highlightedFolder}
      /> */}

      <ConfirmDeleteModal
        opened={confirmModalOpen}
        onClose={() => {
          setConfirmModalOpen(false);
          setPendingDelete(null);
        }}
        onConfirm={confirmDeletion}
        title="Confirm Deletion"
        message={
          pendingDelete?.type === "folder"
            ? `Are you sure you want to delete the folder "${pendingDelete.name}" and all its sessions?`
            : `Are you sure you want to delete this session?`
        }
      />
    </Flex>
  );
}
