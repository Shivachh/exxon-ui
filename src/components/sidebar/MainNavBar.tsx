import { Flex, Tooltip, Box } from "@mantine/core";
import { Home, Folder, Share2, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface NavItem {
  label: string;
  icon: any;
  key: string;
  path?: string;
}

interface MainNavBarProps {
  activeNav: string;
  setActiveNav: (key: string) => void;
  showFoldersSidebar: boolean;
  setShowFoldersSidebar: (value: boolean) => void;
  setIsModalOpen: (value: boolean) => void;
  isMobile: boolean;
  setHighlightedFolder: (id: string | null) => void;
  setHighlightedSessionId: (id: string | null) => void;
}

export default function MainNavBar({
  activeNav,
  setActiveNav,
  showFoldersSidebar,
  setShowFoldersSidebar,
  setIsModalOpen,
  isMobile,
  setHighlightedFolder,
  setHighlightedSessionId,
}: MainNavBarProps) {
  const navigate = useNavigate();

  const navItems: NavItem[] = [
    { label: "Home", icon: Home, key: "home", path: "/dashboard" },
    { label: "My Folders", icon: Folder, key: "folders" },
    { label: "Shared Folders", icon: Share2, key: "shared" },
    { label: "EMA Chat", icon: MessageCircle, key: "chat" },
  ];

  const clearHighlightIfNotChat = () => {
    if (!window.location.pathname.includes("/dashboard/chat/")) {
      setHighlightedFolder(null);
      setHighlightedSessionId(null);
    }
  };

  return (
    <Box
      style={{
        width: 80,
        height: "100%",
        background: "linear-gradient(to bottom, #0d1117, #0b0e13 70%)",
        color: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "1rem",
        zIndex: 60,
      }}
    >
      <Flex direction="column" gap="lg" align="center">
        {navItems.map(({ label, icon: Icon, key, path }) => (
          <Tooltip key={label} label={label} position="right" withArrow>
            <Flex
              direction="column"
              align="center"
              gap={4}
              onClick={() => {
                if (key === "folders") {
                  if (activeNav === "folders") {
                    setShowFoldersSidebar(false);
                    setActiveNav("home");
                    clearHighlightIfNotChat();
                  } else {
                    setShowFoldersSidebar(true);
                    setActiveNav("folders");
                  }
                } else if (key === "chat") {
                  setIsModalOpen(true);
                  setActiveNav("chat");
                  if (showFoldersSidebar) {
                    setShowFoldersSidebar(false);
                    clearHighlightIfNotChat();
                  }
                } else if (key === "home" && path) {
                  navigate(path);
                  setActiveNav("home");
                  if (showFoldersSidebar) {
                    setShowFoldersSidebar(false);
                    clearHighlightIfNotChat();
                  }
                } else if (key === "shared") {
                  setActiveNav("shared");
                  if (showFoldersSidebar) {
                    setShowFoldersSidebar(false);
                    clearHighlightIfNotChat();
                  }
                }
              }}
              style={{
                cursor: key === "shared" ? "not-allowed" : "pointer",
                color:
                  activeNav === key
                    ? "#3b82f6"
                    : key === "shared"
                    ? "#6b7280"
                    : "#e2e8f0",
                fontSize: "0.75rem",
              }}
            >
              <Icon size={22} strokeWidth={1.5} />
              <span style={{ fontSize: 11 }}>{label}</span>
            </Flex>
          </Tooltip>
        ))}
      </Flex>
    </Box>
  );
}
