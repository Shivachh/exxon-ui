import "../../styles/sidebar.css";
import { useState } from "react";
import { Box, Tooltip, Flex, ActionIcon, Loader } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import {
  IconChevronsLeft,
  IconChevronsRight,
  IconSearch,
  IconMessageCircle,
  IconHome,
  IconFolder,
  IconChevronDown,
} from "@tabler/icons-react";
import SidebarFolderSection from "./SidebarFolderSection";
import { Folder } from "../../data/folders";
import { Session } from "../../data/sessions";
import FolderSelectModal from "../FolderSelectModal";
import { useNavigate } from "react-router-dom";

interface FoldersSidebarProps {
  showFoldersSidebar: boolean;
  sidebarRef: React.RefObject<HTMLDivElement>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortedFolders: Folder[];
  localSessionFolders: Record<string, Session[]>;
  expandedFolders: Record<string, boolean>;
  highlightedFolder: string | null;
  folderRefs: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
  toggleFolder: (id: string) => void;
  requestDeleteFolder: (id: string, name: string) => void;
  requestDeleteSession: (id: string, folderId: string) => void;
  highlightedSessionId: string | null;
  setHighlightedFolder: (id: string | null) => void;
  setHighlightedSessionId: (id: string | null) => void;
  onClose: () => void;
  onFolderSelect?: (folder: Folder) => void;
  activeNav: string;
  setActiveNav: (val: string) => void;
  loading: boolean;
  setFolderModalOpened: React.Dispatch<React.SetStateAction<boolean>>;
  setCreateNewChat: React.Dispatch<React.SetStateAction<boolean>>;
  loadingNewChat: boolean;
  handleCreateNewFolderAndSession: (folderID?: string) => Promise<void>;
}

export default function FoldersSidebar({
  sidebarRef,
  searchQuery,
  setSearchQuery,
  sortedFolders,
  localSessionFolders,
  expandedFolders,
  highlightedFolder,
  folderRefs,
  toggleFolder,
  requestDeleteFolder,
  requestDeleteSession,
  highlightedSessionId,
  setHighlightedFolder,
  setHighlightedSessionId,
  onFolderSelect,
  activeNav,
  setActiveNav,
  loading,
  setFolderModalOpened,
  setCreateNewChat,
  loadingNewChat,
  handleCreateNewFolderAndSession,
}: FoldersSidebarProps) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isTablet = useMediaQuery("(max-width: 1200px)");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [foldersExpanded, setFoldersExpanded] = useState(true);
  // const [folderModalOpened, setFolderModalOpened] = useState(false);
  const navigate = useNavigate();

  const sidebarWidth = isCollapsed
    ? 80
    : isMobile
    ? "calc(100% - 80px)"
    : isTablet
    ? 240
    : 280;

  const toggleCollapse = () => setIsCollapsed((v) => !v);
  const toggleFoldersExpanded = () => setFoldersExpanded((v) => !v);

  /* ---------------- Collapsed Sidebar ---------------- */
  const collapsedSidebar = (
    <Box className="sidebar-collapsed" ref={sidebarRef}>
      <Tooltip label="Expand Sidebar" position="right" withArrow>
        <ActionIcon
          variant="subtle"
          onClick={toggleCollapse}
          className="icon-btn"
        >
          <IconChevronsRight size={30} />
        </ActionIcon>
      </Tooltip>

      <Tooltip label="Search" position="right" withArrow>
        <ActionIcon
          variant="subtle"
          className="icon-btn"
          onClick={() => {
            // window.dispatchEvent(new CustomEvent("openSearchModal"));
            toggleCollapse();
          }}
        >
          <IconSearch size={24} />
        </ActionIcon>
      </Tooltip>

      <Tooltip label="New Chat" position="right" withArrow>
        <ActionIcon
          variant="subtle"
          className="icon-btn"
          onClick={() => {
            setActiveNav("newchat");
            setHighlightedFolder(null);
            setHighlightedSessionId(null);
            // setFolderModalOpened(true);
            setCreateNewChat(true);
          }}
        >
          {loadingNewChat ? (
            <Loader color="white" size={16} className="ml-2" />
          ) : (
            <IconMessageCircle size={24} />
          )}
        </ActionIcon>
      </Tooltip>

      <Tooltip label="Home" position="right" withArrow>
        <ActionIcon
          variant="subtle"
          className="icon-btn"
          onClick={() => {
            setActiveNav("home");
            setHighlightedFolder(null);
            setHighlightedSessionId(null);
            onFolderSelect?.({ id: "home", name: "Home" } as Folder);
            navigate("/dashboard");
          }}
        >
          <IconHome size={24} />
        </ActionIcon>
      </Tooltip>
    </Box>
  );

  /* ---------------- Expanded Sidebar ---------------- */
  const expandedSidebar = (
    <Box
      className="w-[280px] py-2 px-[10px] space-y-4 overflow-y-auto h-full"
      ref={sidebarRef}
      // style={{
      //   width: sidebarWidth,
      //   height: "100%",
      //   overflowY: "scroll",
      //   overflowX: "hidden",
      //   boxSizing: "border-box",
      //   display: "block",
      // }}
    >
      {/* Collapse button */}
      <Flex justify="flex-end" mb={10}>
        <ActionIcon variant="subtle" onClick={toggleCollapse}>
          <IconChevronsLeft size={30} color="#E2E8F0" />
        </ActionIcon>
      </Flex>

      {/* Search bar */}
      <div className="sidebar-search">
        <IconSearch size={18} color="#6B7280" />
        <input
          type="text"
          placeholder="Search Chats"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Core menu */}
      <div className="sidebar-menu space-y-2">
        {[
          {
            label: "New Chat",
            icon: <IconMessageCircle size={24} />,
            key: "newchat",
            onClick: () => {
              setActiveNav("newchat");
              setHighlightedFolder(null);
              setHighlightedSessionId(null);
              // setFolderModalOpened(true);
              setCreateNewChat(true);
            },
            css: "cursor-pointer bg-blue-500 text-white text-sm flex items-center space-x-2 px-4 py-1 rounded-full",
          },
          {
            label: "Home",
            icon: <IconHome size={24} />,
            key: "home",
            onClick: () => {
              setActiveNav("home");
              setHighlightedFolder(null);
              setHighlightedSessionId(null);
              window.dispatchEvent(
                new CustomEvent("resetBreadcrumb", {
                  detail: {
                    highlight: "hello",
                  },
                })
              );
              navigate("/dashboard");
            },
            css: "sidebar-menu-item",
          },
        ].map((item) => (
          <div
            key={item.key}
            className={` ${item.css} ${activeNav === item.key ? "active" : ""}`}
            onClick={item.onClick}
          >
            <span>{item.icon}</span>
            <span className="flex-1">{item.label}</span>
            {item.key === "newchat" && loadingNewChat ? (
              <Loader color="white" size={16} className="ml-2" />
            ) : (
              <></>
            )}
          </div>
        ))}
      </div>

      {/* Folders section */}
      <div
        className="sidebar-section-header"
        onClick={toggleFoldersExpanded}
        style={{
          // marginTop: 36,
          fontWeight: highlightedFolder || highlightedSessionId ? 700 : 400,
        }}
      >
        <Flex align="center" gap="sm">
          <IconFolder size={24} />
          <span>My Folders</span>
        </Flex>
        <div
          style={{
            transform: foldersExpanded ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.25s ease",
          }}
        >
          <IconChevronDown size={20} />
        </div>
      </div>

      {/* Folder list */}
      <div
        className="sidebar-folder-list-wrapper"
        style={{
          maxHeight: foldersExpanded ? "" : "0px",
          overflow: "hidden",
          transition: "max-height 0.25s ease",
          marginTop: 0,
        }}
      >
        <div style={{ paddingLeft: 24 }} className="relative">
          {loading ? (
            <div className="pl-4 space-y-4">
              <div className="bg-slate-600 w-full h-5 rounded-lg animate-pulse"></div>
              <div className="bg-slate-600 w-3/5 h-5 rounded-lg animate-pulse"></div>
              <div className="bg-slate-600 w-4/5 h-5 rounded-lg animate-pulse"></div>
              <div className="bg-slate-600 w-2/5 h-5 rounded-lg animate-pulse"></div>
              <div className="bg-slate-600 w-4/5 h-5 rounded-lg animate-pulse"></div>
            </div>
          ) : (
            <SidebarFolderSection
              folders={sortedFolders}
              sessionFolders={localSessionFolders}
              expandedFolders={expandedFolders}
              highlightedFolder={highlightedFolder}
              highlightedSessionId={highlightedSessionId}
              folderRefs={folderRefs}
              toggleFolder={toggleFolder}
              requestDeleteFolder={requestDeleteFolder}
              requestDeleteSession={requestDeleteSession}
              setHighlightedFolder={setHighlightedFolder}
              setHighlightedSessionId={setHighlightedSessionId}
              onFolderSelect={onFolderSelect}
              activeNav={activeNav}
              setActiveNav={setActiveNav}
              searchQuery={searchQuery}
              setFolderModalOpened={setFolderModalOpened}
              handleCreateNewFolderAndSession={handleCreateNewFolderAndSession}
            />
          )}
        </div>
      </div>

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
    </Box>
  );

  return isCollapsed ? collapsedSidebar : expandedSidebar;
}
