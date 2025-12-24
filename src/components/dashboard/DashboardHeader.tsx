import {
  ActionIcon,
  Avatar,
  Box,
  Flex,
  Menu,
  Tooltip,
  Breadcrumbs,
  Text,
  Group,
} from "@mantine/core";
import {
  IconMenu2,
  IconHelpCircle,
  IconMoon,
  IconLogout,
  IconDatabase,
} from "@tabler/icons-react";
import { useState } from "react";
import { useAuth } from "../../auth/useAuth";
import { useMediaQuery } from "@mantine/hooks";
import { useLocation, useNavigate } from "react-router-dom";

interface DashboardHeaderProps {
  onToggleSidebar: () => void;
  onSearch: () => void;
  onHelp: () => void;
  breadcrumbs: { label: string; path?: string }[];
}

export default function DashboardHeader({
  onToggleSidebar,
  onSearch,
  onHelp,
  breadcrumbs,
}: DashboardHeaderProps) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { account, logout } = useAuth();
  const isMobile = useMediaQuery("(max-width: 768px)");
  const navigate = useNavigate();
  const location = useLocation();

  const isTraining = location.pathname.includes("/dashboard/training");
  const isHome =
    location.pathname === "/dashboard" ||
    location.pathname === "/dashboard/home";

  return (
    <Box
      // px="lg"
      // py="sm"
      style={{
        background:
          "linear-gradient(90deg, #0b1220 0%, #0d2a33 60%, #0b3d35 100%)",
        borderBottom: "1px solid #1f2937",
        zIndex: 100,
      }}
      className="px-3 py-1"
    >
      <Flex justify="space-between" align="center" wrap="nowrap">
        {/* ---------- Left: breadcrumbs ---------- */}
        <Flex align="center" gap="sm">
          {isMobile && (
            <ActionIcon variant="subtle" color="gray" onClick={onToggleSidebar}>
              <IconMenu2 size={20} />
            </ActionIcon>
          )}
          <img
            src="/assets/home/exxonmobil-logo.svg"
            alt="Time saved icon"
            width="100"
            height="auto"
            loading="lazy"
            className="relative top-[2px] cursor-pointer"
            onClick={() => {
              navigate(`/dashboard`, {
                state: { initialMessage: "" },
              });
              window.dispatchEvent(
                new CustomEvent("resetBreadcrumb", {
                  detail: {
                    highlight: "hello",
                  },
                })
              );
            }}
          />
          /
          <Breadcrumbs
            separator="/"
            separatorMargin="sm"
            styles={{
              root: { fontSize: "0.9rem", fontWeight: 500 },
              separator: { color: "#9ca3af" },
            }}
          >
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <Text
                  key={index}
                  fw={isLast ? 700 : 500}
                  c={isLast ? "white" : "gray.4"}
                  style={{ cursor: crumb.path ? "pointer" : "default" }}
                  onClick={() => crumb.path && navigate(crumb.path)}
                  className="text-sm"
                >
                  {crumb.label.length > 20 ? (
                    <Tooltip
                      label={crumb.label}
                      withArrow
                      className="max-w-[600px] text-wrap"
                    >
                      <span>{crumb.label.slice(0, 20) + "..."}</span>
                    </Tooltip>
                  ) : (
                    crumb.label
                  )}
                </Text>
              );
            })}
          </Breadcrumbs>
        </Flex>

        {/* ---------- Center: main navigation ---------- */}
        {/* {!isMobile && (
          <Group gap="xl" justify="center">
            <Text
              onClick={() => navigate("/dashboard")}
              fw={isHome ? 700 : 500}
              c={isHome ? "white" : "gray.3"}
              style={{
                cursor: "pointer",
                borderBottom: isHome ? "2px solid white" : "none",
                paddingBottom: 2,
                transition: "color 0.2s, border-bottom 0.2s",
              }}
            >
              Home
            </Text>
            <Text
              onClick={() => navigate("/dashboard/training")}
              fw={isTraining ? 700 : 500}
              c={isTraining ? "white" : "gray.3"}
              style={{
                cursor: "pointer",
                borderBottom: isTraining ? "2px solid white" : "none",
                paddingBottom: 2,
                transition: "color 0.2s, border-bottom 0.2s",
              }}
            >
              Training & Resources
            </Text>
          </Group>
        )} */}

        {/* ---------- Right: actions ---------- */}
        <Flex gap="sm" align="center" wrap="wrap">
          {/* <Tooltip label="Dark Mode">
            <ActionIcon variant="subtle" color="gray">
              <IconMoon size={20} />
            </ActionIcon>
          </Tooltip> */}

          <Tooltip label="Help">
            <ActionIcon variant="subtle" color="gray" onClick={onHelp}>
              {/* <IconHelpCircle size={20} /> */}
              <img
                src="/assets/home/help-icon.svg"
                alt="Time saved icon"
                width="20"
                height="20"
                loading="lazy"
                // className="text-white"
              />
            </ActionIcon>
          </Tooltip>

          <Tooltip label="View Data Sources">
            <ActionIcon
              variant="subtle"
              color="gray"
              onClick={() => navigate("/dashboard/admin")}
            >
              <IconDatabase size={20} />
            </ActionIcon>
          </Tooltip>

          <Menu
            opened={profileMenuOpen}
            onChange={setProfileMenuOpen}
            shadow="md"
            width={180}
            position="bottom-end"
          >
            <Menu.Target>
              <Avatar
                src="/assets/avatar-placeholder.jpg"
                alt="User Avatar"
                radius="xl"
                size="md"
                style={{ cursor: "pointer" }}
              />
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label className="flex flex-col">
                <span
                  className="truncate"
                  title={account?.username ? account.username : ""}
                >
                  {account?.username ? account.username : ""}
                </span>
              </Menu.Label>

              <Menu.Item color="red" onClick={() => logout()}>
                <Flex align="center" gap="xs">
                  <IconLogout size={14} />
                  <span>Logout</span>
                </Flex>
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Flex>
      </Flex>
    </Box>
  );
}
