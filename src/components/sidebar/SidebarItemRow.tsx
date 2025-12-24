import "../../styles/sidebar.css";
import { useState, useEffect, ReactNode } from "react";
import { Group, Text, Menu, ActionIcon } from "@mantine/core";
import {
  IconFolder,
  IconMessageCircle,
  IconPencil,
  IconTrash,
  IconDots,
} from "@tabler/icons-react";

interface SidebarItemRowProps {
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  onRename?: (newName: string) => void;
  onDelete?: () => void;
  onNewChat?: () => void;
  isHighlighted?: boolean;
  type?: "folder" | "session";
}

export default function SidebarItemRow({
  label,
  icon,
  onClick,
  onRename,
  onDelete,
  onNewChat,
  isHighlighted,
  type,
}: SidebarItemRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(label);
  const [lastSavedValue, setLastSavedValue] = useState(label);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    setEditValue(label);
    setLastSavedValue(label);
  }, [label]);

  // 🔸 Close all context menus when another opens
  useEffect(() => {
    const closeAll = () => setShowMenu(false);
    window.addEventListener("closeAllContextMenus", closeAll);
    return () => window.removeEventListener("closeAllContextMenus", closeAll);
  }, []);

  const handleSave = () => {
    if (onRename && editValue.trim() && editValue !== lastSavedValue) {
      onRename(editValue.trim());
      setLastSavedValue(editValue.trim());
    }
    setIsEditing(false);
  };

  // 🔸 Close on outside click
  useEffect(() => {
    const handleOutsideClick = () => showMenu && setShowMenu(false);
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, [showMenu]);

  return (
    <Group
      onClick={!isEditing ? onClick : undefined}
      className={`sidebar-item-row ${isHighlighted ? "active" : ""} ${
        type === "folder" ? "folder-row" : "session-row"
      }`}
      style={{ cursor: isEditing ? "default" : "pointer" }}
      onMouseEnter={(e) => {
        const dots = e.currentTarget.querySelector(
          ".sidebar-item-dots"
        ) as HTMLElement;
        if (dots) dots.style.opacity = "1";
      }}
      onMouseLeave={(e) => {
        const dots = e.currentTarget.querySelector(
          ".sidebar-item-dots"
        ) as HTMLElement;
        if (dots) dots.style.opacity = "0";
      }}
    >
      {isEditing ? (
        <input
          autoFocus
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSave();
            if (e.key === "Escape") {
              setIsEditing(false);
              setEditValue(lastSavedValue);
            }
          }}
          onBlur={handleSave}
          style={{
            flex: 1,
            backgroundColor: "white",
            border: "1px solid #D1D5DB",
            borderRadius: 8,
            color: "#111122",
            padding: "6px 8px",
            fontSize: "0.9rem",
            outline: "none",
          }}
        />
      ) : (
        <Group
          gap={8}
          style={{
            flex: 1,
            minWidth: 0,
            alignItems: "center",
            overflow: "hidden",
          }}
        >
          {icon && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {icon}
            </div>
          )}
          <Text
            size="sm"
            fw={isHighlighted ? 700 : 400}
            c={isHighlighted ? "white" : "#E2E8F0"}
            style={{
              flex: "1 1 0%",
              minWidth: 0,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              display: "inline-block",
              // lineHeight: 1.3,
              letterSpacing: "0.01em",
              fontFamily: "inherit",
              wordBreak: "keep-all",
              fontSize: "0.8rem",
            }}
            title={lastSavedValue || label}
          >
            {lastSavedValue || label}
          </Text>
        </Group>
      )}

      {/* Context Menu (dots + dropdown) */}
      {!isEditing && (
        <Menu
          opened={showMenu}
          onChange={setShowMenu}
          shadow="md"
          width={190}
          withinPortal
          position="right-start" // ✅ aligns neatly beside dots
          offset={6} // ✅ small gap between button and menu
          zIndex={4000}
          transitionProps={{ transition: "fade", duration: 100 }}
          classNames={{
            dropdown: "context-menu-dropdown",
            item: "context-menu-item",
          }}
        >
          <Menu.Target>
            <ActionIcon
              variant="transparent"
              className="sidebar-item-dots"
              // onClick={(e) => {
              //   e.preventDefault();
              //   e.stopPropagation();
              //   window.dispatchEvent(new CustomEvent("closeAllContextMenus"));
              //   setShowMenu((prev) => !prev);
              // }}
              onMouseEnter={() => {
                window.dispatchEvent(new CustomEvent("closeAllContextMenus"));
                setShowMenu(true);
              }}
              onMouseLeave={() => {
                setTimeout(() => {
                  setShowMenu((prev) => {
                    return document.querySelector(
                      ".context-menu-dropdown:hover"
                    )
                      ? true
                      : false;
                  });
                }, 100);
              }}
              styles={{
                root: {
                  opacity: 0,
                  transition: "opacity 0.2s ease",
                  color: "#9CA3AF",
                  cursor: "pointer",
                  "&:hover": { background: "transparent", color: "#9CA3AF" },
                },
              }}
            >
              <IconDots size={16} style={{ pointerEvents: "none" }} />
            </ActionIcon>
          </Menu.Target>

          <Menu.Dropdown
            onMouseLeave={() => {
              setShowMenu(false);
            }}
          >
            {type === "folder" && (
              <Menu.Item
                leftSection={<IconMessageCircle size={16} />}
                onClick={(e) => {
                  e.stopPropagation();
                  onNewChat?.();
                }}
              >
                <span className="text-[#111122]">New Chat</span>
              </Menu.Item>
            )}
            <Menu.Item
              leftSection={<IconPencil size={16} />}
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
                setShowMenu(false);
              }}
            >
              <span className="text-[#111122]">Rename</span>
            </Menu.Item>
            <Menu.Item
              leftSection={<IconTrash size={16} />}
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.();
                setShowMenu(false);
              }}
            >
              <span className="text-[#111122]">Delete</span>
            </Menu.Item>
            <Menu.Item
              leftSection={<IconFolder size={16} />}
              disabled
              className="disabled:opacity-[38%]"
            >
              <span className="text-[#111122]">Move To (coming soon)</span>
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      )}
    </Group>
  );
}
