import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Group, Stack, Text } from "@mantine/core";

import AssistantImage from "/assets/ai-agent.jpg";
import {
  fetchAllFolders,
  fetchFolderMetadata,
  updateFolder,
} from "../../services/folderService";
import ContextGeneralInfo from "../../components/context/ContextGeneralInfo";
import ContextBreakdown from "../../components/context/ContextBreakdown";
import ContextEquipment from "../../components/context/ContextEquipment";
import ContextSAB from "../../components/context/ContextSAB";
import PageHero from "../../components/layout/PageHero";
import AssistantIntroCard from "../../components/common/AssistantIntroCard";

import { createSession, fetchSessionById } from "../../services/sessionService";
import axios from "../../utils/axiosInstance";
import { saveSessionToStorage } from "../../utils/sessionStorage";
import {
  fetchPBS,
  mapRawToSessionContextLevel,
} from "../../services/contextService";
import { isAxiosError } from "axios";
import { SessionContextLevel } from "../../data/contexts";

interface RawPBSLevel {
  code: string;
  name: string;
  children?: RawPBSLevel[];
}

interface UpdateFolderPayload {
  name: string;
  location: string;
  pbsLevel1: string;
  pbsLevel2: string;
  sabLevel1: number;
  sabLevel2: number;
  ecLevel1: string[];
  ecLevel2: string[];
  emcapsStage: string;
  projectName: string;
  projectType: string;
}

export default function ContextSetupPage() {
  const [folderName, setFolderName] = useState<string | null>(null);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [loadingFolders, setLoadingFolders] = useState(true);

  const [projectName, setProjectName] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [projectType, setProjectType] = useState("");
  const [emcapsStage, setEmcapsStage] = useState<string | null>(null);

  const [pbsLevel1, setPbsLevel1] = useState<SessionContextLevel>({
    Code: "",
    Description: "",
    Name: "",
  });

  const [pbsLevel2, setPbsLevel2] = useState<SessionContextLevel>({
    Code: "",
    Description: "",
    Name: "",
  });

  const [sabSelection, setSabSelection] = useState({
    sabLevel1: 0,
    sabLevel2: 0,
  });

  const [ecLevel1, setEcLevel1] = useState<string[]>([]);
  const [ecLevel2, setEcLevel2] = useState<string[]>([]);

  const [pbsLevel1Options, setPbsLevel1Options] = useState<
    SessionContextLevel[]
  >([]);
  const [pbsLevel2Options, setPbsLevel2Options] = useState<
    SessionContextLevel[]
  >([]);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"success" | "error" | null>(null);
  const [errors, setErrors] = useState<{ projectName?: string }>({});
  const [userQuestion, setUserQuestion] = useState<string>("");

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const folderFromState = location.state?.folder;
    const lastUsedId = localStorage.getItem("lastUsedFolderId");

    const handleFolder = (id: string, name: string) => {
      setFolderId(id);
      setFolderName(name);
      localStorage.setItem("lastUsedFolderId", id);
      window.dispatchEvent(
        new CustomEvent("refreshSidebar", { detail: { highlight: id } })
      );
    };

    if (folderFromState?.id && folderFromState?.name) {
      handleFolder(folderFromState.id, folderFromState.name);
      setLoadingFolders(false);
    } else if (lastUsedId) {
      fetchFolderMetadata()
        .then((folders) => {
          const match = folders.find((f) => f.id === lastUsedId);
          if (match) {
            handleFolder(match.id, match.name);
          } else {
            setFolderId(null);
            setFolderName(null);
            localStorage.removeItem("lastUsedFolderId");
          }
        })
        .catch((err) => {
          console.error("Error fetching folder metadata:", err);
          setFolderId(null);
          setFolderName(null);
          localStorage.removeItem("lastUsedFolderId");
        })
        .finally(() => setLoadingFolders(false));
    } else {
      fetchFolderMetadata().then(async (folders) => {
        if (folders.length === 0) {
          try {
            const res = await axios.post("/folders", {
              name: "My First Project",
            });
            handleFolder(res.data.id, res.data.name);
          } catch (err) {
            console.error("Failed to create default folder:", err);
          }
        } else {
          const first = folders[0];
          handleFolder(first.id, first.name);
        }
        setLoadingFolders(false);
      });
    }
  }, [location.state]);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchPBS();
        if (!Array.isArray(data)) return;
        const normalized = mapRawToSessionContextLevel(data);
        setPbsLevel1Options(normalized);
      } catch (err) {
        console.error("Failed to fetch PBS:", err);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const selected = pbsLevel1Options.find(
      (opt) => opt.Code === pbsLevel1.Code
    );
    const level2Options = selected?.Children ?? [];
    setPbsLevel2Options(level2Options);

    if (
      !level2Options.find(
        (opt: SessionContextLevel) => opt.Code === pbsLevel2.Code
      )
    ) {
      setPbsLevel2({ Code: "", Description: "", Name: "" });
    }
  }, [pbsLevel1, pbsLevel1Options]);

  if (!loadingFolders && !folderId) {
    return (
      <Box
        w="100%"
        px="xl"
        flex={1}
        c="white"
        style={{ overflowY: "auto" }}
      >
        <Text size="lg" c="red.4" mb="md">
          ❌ This folder no longer exists or was deleted.
        </Text>
        <Button color="blue" onClick={() => navigate("/dashboard")}>
          Return to Dashboard
        </Button>
      </Box>
    );
  }

  const validate = () => {
    const trimmed = projectName.trim().toLowerCase();
    const newErrors: typeof errors = {};
    if (!trimmed) newErrors.projectName = "Session name is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!folderId || !validate()) return;

    try {
      setLoading(true);

      const payload: UpdateFolderPayload = {
        name: folderName || "Untitled",
        location: projectLocation || "",
        pbsLevel1: pbsLevel1?.Code || "",
        pbsLevel2: pbsLevel2?.Code || "",
        sabLevel1: sabSelection.sabLevel1 ?? -1,
        sabLevel2: sabSelection.sabLevel2 ?? -1,
        ecLevel1,
        ecLevel2,
        emcapsStage: emcapsStage || "",
        projectName: projectName || "",
        projectType: projectType || "",
      };

      await updateFolder(folderId, payload);
      const session = await createSession(
        folderId,
        projectName || "Untitled Session"
      );
      if (!session?.id) throw new Error("Session not returned");

      saveSessionToStorage(session.id, folderName ?? "Untitled", projectName);
      localStorage.setItem("lastUsedFolderName", folderName || "");

      const hydrated = await fetchSessionById(session.id);

      window.dispatchEvent(
        new CustomEvent("refreshSidebar", {
          detail: {
            highlight: folderId,
            session: hydrated,
          },
        })
      );

      navigate(`/dashboard/chat/${session.id}`, {
        state: { initialMessage: userQuestion },
      });

      setStatus("success");
    } catch (err: any) {
      if (isAxiosError(err)) {
        const message =
          err.response?.data?.detail?.message ||
          err.response?.data?.message ||
          "Something went wrong while creating your session. Please try again.";

        setErrors({ projectName: message });
        console.error("API error:", message);
      } else {
        console.error("Unexpected error:", err);
        setErrors({
          projectName:
            "A network or application error occurred. Please try again or refresh the page.",
        });
      }

      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      w="100%"
      px="xl"
      flex={1}
      c="white"
      style={{ overflowY: "auto", paddingTop: '5px' }}
    >
  
      {folderName && <AssistantIntroCard imageSrc={AssistantImage} />}

      {loadingFolders ? (
        <Text c="gray.5">Loading folder info...</Text>
      ) : (
        <Box
          bg="#161B22"
          p="xl"
          style={{
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
            width: "100%",
            maxWidth: "100%",
            margin: "0 auto",
          }}
        >
          <Stack gap="xl">
            <ContextGeneralInfo
              projectName={projectName}
              setProjectName={(val) => {
                setProjectName(val);
                if (errors.projectName) setErrors({});
                if (status === "error") setStatus(null);
              }}
              location={projectLocation}
              setLocation={setProjectLocation}
              projectType={projectType}
              setProjectType={setProjectType}
              emcapsStage={emcapsStage}
              setEmcapsStage={setEmcapsStage}
              error={errors.projectName}
            />

            <ContextBreakdown
              pbsLevel1={pbsLevel1}
              setPbsLevel1={setPbsLevel1}
              pbsLevel2={pbsLevel2}
              setPbsLevel2={setPbsLevel2}
              projectType={projectType}
              setProjectType={setProjectType}
              pbsLevel1Options={pbsLevel1Options}
              pbsLevel2Options={pbsLevel2Options}
              setPbsLevel2Options={setPbsLevel2Options}
              emcapsStage={emcapsStage}
              setEmcapsStage={setEmcapsStage}
            />

            <ContextSAB selected={sabSelection} setSelected={setSabSelection} />

            <ContextEquipment
              equipmentLevel1={ecLevel1}
              setEquipmentLevel1={setEcLevel1}
              equipmentLevel2={ecLevel2}
              setEquipmentLevel2={setEcLevel2}
            />

            <Box pt="sm">
              <Group justify="flex-start">
                <Button
                  onClick={handleSubmit}
                  color="blue"
                  radius="md"
                  size="md"
                  loading={loading}
                >
                  Continue
                </Button>
              </Group>
              {status === "success" && (
                <Text size="sm" c="green.4" mt="xs">
                  ✅ Session created successfully.
                </Text>
              )}
              {status === "error" && !errors.projectName && (
                <Text size="sm" c="red.4" mt="xs">
                  ❌ Failed to create session.
                </Text>
              )}
            </Box>
          </Stack>
        </Box>
      )}
    </Box>
  );
}
