import { Box } from "@mantine/core";
import { useState, useEffect, useMemo } from "react";
import moment from "moment-timezone";
import { useNavigate } from "react-router-dom";
import { useMediaQuery } from "@mantine/hooks";
import {
  createFolder,
  fetchFolderMetadata,
  generateTimeStamp,
} from "../services/folderService";
import { fetchStats } from "../services/dashboardService";
import { Folder } from "../data/folders";
import FolderSelectModal from "../components/FolderSelectModal";
import HeroSection from "../components/dashboard/home/HeroSection";
import MeetKlaraSection from "../components/dashboard/home/MeetKlaraSection";
import EfficiencySection from "../components/dashboard/home/EfficiencySection";
import { showNotification } from "@mantine/notifications";
import TrainingResourcesPage from "./TrainingResourcesPage";
import FAQ from "./FAQ";
import FeaturesList from "./FeaturesList";
import { createSession, fetchSessionById } from "../services/sessionService";
import { saveSessionToStorage } from "../utils/sessionStorage";
import { statsTypes } from "../data/dashboard";

export default function DashboardHome() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"user" | "all_users">("user");
  const [filters, setFilters] = useState({
    startDate: null as string | null,
    endDate: null as string | null,
  });
  const [stats, setStats] = useState<{
    status: "" | "fetching" | "fetched" | "failed";
    data: Record<string, any>;
  }>({
    status: "",
    data: {},
  });

  const [allFolders, setAllFolders] = useState<Folder[]>([]);

  const today = useMemo(() => new Date(), []);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width: 768px)");

  // useEffect(() => {
  //   const load = async () => {
  //     try {
  //       const folders = await fetchFolderMetadata();
  //       setAllFolders(folders);
  //     } catch (err) {
  //       console.error("Failed to fetch folders", err);
  //     }
  //   };
  //   load();
  // }, [isModalOpen]);

  const getStats = async (datePayload?: {
    startDate: string;
    endDate: string;
  }) => {
    try {
      setStats({
        status: "fetching",
        data: {},
      });
      let payload;
      if (datePayload) {
        payload = {
          start_date: datePayload.startDate,
          end_date: datePayload.endDate,
        } as statsTypes;
      }

      const res = await fetchStats(payload);

      if (res.status !== "success") {
        showNotification({
          title: "Failed to fetch dashboard stats",
          message: "Please try again",
          color: "red",
        });
        setStats({
          status: "failed",
          data: {},
        });
        return;
      }
      setStats({
        status: "fetched",
        data: res.data,
      });
    } catch (err: any) {
      console.error("Failed to fetch stats", err);
    }
  };

  useEffect(() => {
    if (filters.startDate && filters.endDate) {
      getStats({
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }
  }, [filters]);

  useEffect(() => {
    const endDate = moment().format("YYYY-MM-DD");
    const startDate = moment().subtract(7, "days").format("YYYY-MM-DD");

    setFilters({ startDate, endDate });
  }, []);

  const handleCreateNewFolderAndSession = async () => {
    const timeStamp = generateTimeStamp();

    let newFolderName = "Unsorted";
    const newSessionName = timeStamp;

    try {
      setLoading(true);
      // const trimmedNewName = newFolderName;
      // const isCreatingNew = !selectedFolderId && !!trimmedNewName;

      const folderExists = folders.find(
        (f) => f.name.toLowerCase() === newFolderName.toLowerCase()
      );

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
        showNotification({
          title: "Failed to create folder",
          message: "Please try again",
          color: "red",
        });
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
      setLoading(false);
    }
  };

  // const handleContinue = async () => {
  //   try {
  //     setLoading(true);

  //     const trimmedNewName = newFolderName.trim();
  //     const isCreatingNew = !selectedFolderId && !!trimmedNewName;
  //     const duplicate = folders.find(
  //       (f) => f.name.toLowerCase() === trimmedNewName.toLowerCase()
  //     );

  //     let finalFolder: Folder | null = null;

  //     if (isCreatingNew) {
  //       if (duplicate) {
  //         notifications.show({
  //           title: "Duplicate Folder",
  //           message: "A folder with this name already exists.",
  //           color: "red",
  //         });
  //         return; // ✅ still okay — `finally` will run
  //       }

  //       finalFolder = await createFolder({
  //         name: trimmedNewName,
  //         location: "",
  //         pbsLevel1: "",
  //         pbsLevel2: "",
  //         sabLevel1: -1,
  //         sabLevel2: -1,
  //         ecLevel1: [],
  //         ecLevel2: [],
  //         emcapsStage: "",
  //         projectName: "",
  //         projectType: "",
  //       });
  //     } else if (selectedFolderId) {
  //       finalFolder = folders.find((f) => f.id === selectedFolderId) || null;
  //     }

  //     if (!finalFolder) return;

  //     const session = await createSession(finalFolder.id, newChatName);
  //     if (!session?.id) throw new Error("Session not returned");

  //     saveSessionToStorage(
  //       session.id,
  //       finalFolder.name ?? "Untitled",
  //       finalFolder.projectName
  //     );
  //     localStorage.setItem("lastUsedFolderName", finalFolder.name || "");

  //     const hydrated = await fetchSessionById(session.id);

  //     window.dispatchEvent(
  //       new CustomEvent("refreshSidebar", {
  //         detail: {
  //           highlight: finalFolder.id,
  //           session: hydrated,
  //         },
  //       })
  //     );

  //     showNotification({
  //       title: "Successful!",
  //       message: "Created new session.",
  //       color: "green",
  //     });

  //     navigate(`/dashboard/chat/${session.id}`, {
  //       state: { initialMessage: "" },
  //     });
  //     onClose();
  //   } catch (err: any) {
  //     const message =
  //       err?.response?.data?.message ||
  //       "Something went wrong! Please try again.";

  //     setError(message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  useEffect(() => {
    fetchFolderMetadata()
      .then((folders: Folder[]) => {
        setFolders(folders);
      })
      .catch((err) => {
        console.error("Failed to fetch folder metadata", err);
        setFolders([]);
      });
  }, []);

  return (
    <Box
      style={{
        width: "100%",
        height: "100%",
        overflowX: "hidden",
        overflowY: "auto",
        // backgroundColor: "#0b0e13",
        minHeight: 0,
      }}
      className="space-y-[64px] bg-[#0b1220]"
    >
      <HeroSection
        onStartChat={handleCreateNewFolderAndSession}
        loading={loading}
      />
      {/* <MeetKlaraSection /> */}
      <FeaturesList />
      <TrainingResourcesPage />
      <EfficiencySection
        stats={stats}
        filters={filters}
        setFilters={setFilters}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        today={today}
        isMobile={isMobile}
      />
      <FAQ />
      {/* <FolderSelectModal
        opened={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmFolder}
      /> */}
    </Box>
  );
}
