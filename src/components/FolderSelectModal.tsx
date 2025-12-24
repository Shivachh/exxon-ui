import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Button,
  TextInput,
  Group,
  Stack,
  Select,
  Loader,
  Text,
} from "@mantine/core";
import { notifications, showNotification } from "@mantine/notifications";

import { Folder } from "../data/folders";
import { fetchFolderMetadata, createFolder } from "../services/folderService";
import { createSession, fetchSessionById } from "../services/sessionService";
import { saveSessionToStorage } from "../utils/sessionStorage";
import { useNavigate } from "react-router";
import { TriangleAlert } from "lucide-react";

export interface FolderSelectModalProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: (folder: Folder) => void;
  highlightedFolder?: string | null;
}

const FolderSelectModal: React.FC<FolderSelectModalProps> = ({
  opened,
  onClose,
  onConfirm,
  highlightedFolder,
}) => {
  const navigate = useNavigate();

  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState<string>("");
  const [newChatName, setNewChatName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (opened) {
      setSelectedFolderId(highlightedFolder || null);
      fetchFolderMetadata()
        .then((folders: Folder[]) => {
          setFolders(folders);
        })
        .catch((err) => {
          console.error("Failed to fetch folder metadata", err);
          setFolders([]);
        });
    } else {
      setSelectedFolderId(null);
      setNewFolderName("");
      setNewChatName("");
      setError("");
    }
  }, [opened]);

  const handleContinue = async () => {
    try {
      setLoading(true);

      const trimmedNewName = newFolderName.trim();
      const isCreatingNew = !selectedFolderId && !!trimmedNewName;
      const duplicate = folders.find(
        (f) => f.name.toLowerCase() === trimmedNewName.toLowerCase()
      );

      let finalFolder: Folder | null = null;

      if (isCreatingNew) {
        if (duplicate) {
          notifications.show({
            title: "Duplicate Folder",
            message: "A folder with this name already exists.",
            color: "red",
          });
          return; // ✅ still okay — `finally` will run
        }

        finalFolder = await createFolder({
          name: trimmedNewName,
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
      } else if (selectedFolderId) {
        finalFolder = folders.find((f) => f.id === selectedFolderId) || null;
      }

      if (!finalFolder) return;

      const session = await createSession(finalFolder.id, newChatName);
      if (!session?.id) throw new Error("Session not returned");

      saveSessionToStorage(
        session.id,
        finalFolder.name ?? "Untitled",
        finalFolder.projectName
      );
      localStorage.setItem("lastUsedFolderName", finalFolder.name || "");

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

      navigate(`/dashboard/chat/${session.id}`, {
        state: { initialMessage: "" },
      });
      onClose();
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        "Something went wrong! Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const folderOptions = folders.map((f) => ({
    value: f.id,
    label: f.name.trim(),
  }));

  const isContinueDisabled = useMemo(() => {
    const hasChat = !!newChatName.trim();
    const hasFolder = !!selectedFolderId || !!newFolderName.trim();

    return loading || !hasChat || !hasFolder;
  }, [loading, newChatName, selectedFolderId, newFolderName]);

  return (
    <Modal
      opened={opened}
      onClose={() => {
        onClose();
      }}
      // title="Start New Session"
      centered
      size="md"
      classNames={{
        body: "bg-[#0D1117] m-4",
        header: "bg-[#0D1117]",
        content: "rounded-md bg-[#0D1117]",
      }}
      withCloseButton={false}
    >
      <Stack>
        <div className="space-y-1">
          <TextInput
            label={
              <div className="mb-2">
                <p className="text-sm text-[#c9c9c9] font-semibold">
                  Create Chat
                </p>
                <p className="text-xs text-red-500 font-medium">*Required</p>
              </div>
            }
            placeholder="Name your chat session"
            value={newChatName}
            onChange={(e) => setNewChatName(e.currentTarget.value)}
            // required
            bottom={100}
            classNames={{
              // label: "font-semibold",
              input: "border border-gray-500",
            }}
          />
        </div>
        <div className="flex items-center space-x-1 my-2">
          <TriangleAlert size={20} className="text-red-700" />{" "}
          <p className="text-xs text-[#c9c9c9] flex-1">
            Please select an Existing Folder or Create New Folder for your chat
            session
          </p>
        </div>
        <Select
          label="Existing Folder"
          placeholder="Select"
          data={folderOptions}
          value={selectedFolderId}
          onChange={setSelectedFolderId}
          searchable
          clearable
          disabled={!!newFolderName.trim()}
          classNames={{
            label: "font-semibold",
            input: "border border-gray-500",
          }}
        />

        <TextInput
          label="Create New Folder"
          placeholder="Enter new folder name"
          value={newFolderName}
          onChange={(e) => setNewFolderName(e.currentTarget.value)}
          disabled={!!selectedFolderId}
          classNames={{
            label: "font-semibold",
            input: "border border-gray-500",
          }}
        />

        {/* <Text size="xs" c="dimmed">
          Name your chat, then either select an existing folder or create a new
          one — not both.
        </Text> */}

        <Group justify="flex-end" mt="md">
          <Button
            className="bg-white text-black disabled:opacity-50"
            onClick={handleContinue}
            disabled={isContinueDisabled}
          >
            {loading ? <Loader size="xs" color="black" /> : "Continue"}
          </Button>
          <Button
            variant="default"
            onClick={() => {
              onClose();
            }}
            className="bg-transparent border border-white"
          >
            Cancel
          </Button>
        </Group>
        {error && (
          <Text size="sm" c="red.4" mt="xs" className="text-center">
            {error}
          </Text>
        )}
      </Stack>
    </Modal>
  );
};

export default FolderSelectModal;
