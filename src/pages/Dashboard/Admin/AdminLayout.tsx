import { Box, Center, Loader, Tabs } from "@mantine/core";
import { useLocation, useNavigate, Outlet } from "react-router-dom";
import { IconUpload, IconFolderSearch } from "@tabler/icons-react";
import PageHero from "../../../components/layout/PageHero";
import { useEffect, useState } from "react";
import { getUserDetails } from "../../../services/userService";
import { User } from "../../../data/user";

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const [userData, setUserdata] = useState<{
    status: "loading" | "loaded";
    data: User | null;
  }>({
    status: "loading",
    data: null,
  });

  const isViewing = location.pathname.includes("/view");
  const activeTab =
    userData.data?.role === "admin" ? (isViewing ? "view" : "upload") : "view";

  const handleTabChange = (value: string | null) => {
    if (value) navigate(value);
  };

  useEffect(() => {
    const getUserData = async () => {
      const res = await getUserDetails();

      if (res.status !== "success") {
        setUserdata({
          status: "loaded",
          data: null,
        });
        return;
      }
      setUserdata({
        status: "loaded",
        data: res.data,
      });
      return;
    };
    getUserData();
  }, []);

  if (userData.status === "loading") {
    return (
      <Center h="100vh">
        <Loader color="blue" size="md" />
      </Center>
    );
  }

  return (
    <Box px="lg" py="lg" style={{ minHeight: "100%", overflowY: "auto" }}>
      <PageHero
        title={isViewing ? "View Uploaded Files" : "Upload Documents in Bulk"}
        subtitle={
          isViewing
            ? "Browse the list of all previously uploaded documents."
            : "Choose documents. Note that all documents will be immediately uploaded to Azure Storage."
        }
        breadcrumb={[
          { label: "Documents", to: "/dashboard/admin" },
          { label: isViewing ? "View Files" : "Upload Files" },
        ]}
      />

      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        variant="outline"
        radius="md"
        mt="lg"
      >
        <Tabs.List>
          <Tabs.Tab value="view" leftSection={<IconFolderSearch size={16} />}>
            View
          </Tabs.Tab>
          {userData.data?.role === "admin" && (
            <Tabs.Tab value="upload" leftSection={<IconUpload size={16} />}>
              Upload
            </Tabs.Tab>
          )}
        </Tabs.List>
      </Tabs>

      <Box mt="lg">
        <Outlet />
      </Box>
    </Box>
  );
}
