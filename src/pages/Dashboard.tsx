import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Box, Flex, Loader, Drawer, Title, Text } from "@mantine/core";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import HelpDrawer from "../components/dashboard/modals/HelpDrawer";
import SearchModal from "../components/dashboard/modals/SearchModal";
import SettingsDrawer from "../components/dashboard/modals/SettingsDrawer";
import { Breadcrumb } from "../data/dashboard";

export default function Dashboard() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [loading] = useState(false);
  const [breadcrumbs, setBreadcrumbs] = useState<Breadcrumb[]>([
    { label: "Home", path: "/dashboard" },
  ]);

  useEffect(() => {
    const handleCustomEvent = (event: CustomEvent) => {
      setBreadcrumbs([
        {
          label: "Home",
        },
      ]);
    };

    window.addEventListener(
      "resetBreadcrumb",
      handleCustomEvent as EventListener
    );

    return () => {
      window.removeEventListener(
        "resetBreadcrumb",
        handleCustomEvent as EventListener
      );
    };
  }, []);

  return (
    <Flex
      direction="column"
      style={{
        flex: 1,
        width: "100%",
        height: "100vh",
        overflow: "hidden", // ✅ No global scroll
        backgroundColor: "#0b1220", // consistent dark base
      }}
    >
      {/* Header */}
      {!loading && (
        <DashboardHeader
          breadcrumbs={breadcrumbs}
          onToggleSidebar={() => {}}
          onSearch={() => setSearchOpen(true)}
          onHelp={() => setHelpOpen(true)}
        />
      )}

      {/* Main Content Area */}
      <Box
        component="main"
        className="scroll-surface"
        style={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          // maxHeight: "100%", // ✅ prevents inner overflow leak
        }}
      >
        {loading ? (
          <Flex justify="center" align="center" style={{ height: "100%" }}>
            <Loader size="xl" color="blue" />
          </Flex>
        ) : (
          <Outlet context={{ setBreadcrumbs }} />
        )}
      </Box>

      {/* === Drawers & Modals === */}
      <SearchModal opened={searchOpen} onClose={() => setSearchOpen(false)} />
      <HelpDrawer opened={helpOpen} onClose={() => setHelpOpen(false)} />
      <SettingsDrawer
        opened={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
      <Drawer
        opened={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        position="right"
        padding="md"
        title={<Title order={4}>Notifications</Title>}
      >
        <Text size="sm">No new notifications at the moment.</Text>
      </Drawer>
    </Flex>
  );
}
