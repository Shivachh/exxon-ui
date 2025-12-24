export interface SessionMeta {
  id: string;
  name: string;
  createdAt: string;
}

export const getSessionFolders = (): Record<string, SessionMeta[]> => {
  try {
    const stored = localStorage.getItem("sessionFolders");
    const parsed = stored ? JSON.parse(stored) : {};
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch (e) {
    console.error("Failed to parse sessionFolders from localStorage", e);
    return {};
  }
};

export const getSessionDetails = (sessionId: string) => {
  const folders = getSessionFolders();

  for (const [folderName, sessions] of Object.entries(folders)) {
    const match = sessions.find((s) => s.id === sessionId);
    if (match) {
      return {
        folder: folderName,
        sessionName: match.name,
        createdAt: match.createdAt,
      };
    }
  }

  return {
    folder: "Unknown Folder",
    sessionName: "Unknown Session",
    createdAt: "",
  };
};

export const saveSessionToStorage = (
  sessionId: string,
  folderName: string,
  sessionName: string
) => {
  const folders = getSessionFolders();
  const folderSessions = folders[folderName] || [];

  folderSessions.push({
    id: sessionId,
    name: sessionName,
    createdAt: new Date().toISOString(), 
  });

  folders[folderName] = folderSessions;
  localStorage.setItem("sessionFolders", JSON.stringify(folders));
};

export const deleteSessionFromStorage = (sessionId: string) => {
  const folders = getSessionFolders();
  for (const folderName in folders) {
    const updatedSessions = folders[folderName].filter((s) => s.id !== sessionId);
    folders[folderName] = updatedSessions;
  }
  localStorage.setItem("sessionFolders", JSON.stringify(folders));
};

export const saveSessionFoldersToStorage = (
  folders: Record<string, SessionMeta[]>
) => {
  localStorage.setItem("sessionFolders", JSON.stringify(folders));
};
