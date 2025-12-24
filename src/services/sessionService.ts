import { Session } from "../data/sessions";
import axios from "../utils/axiosInstance";

export const createSession = async (
  folderId: string,
  name: string
): Promise<Session> => {
  const res = await axios.post(`/sessions/${folderId}`, {
    name,
  });

  return mapSessionFromApi(res.data.data);
};

export const fetchAllSessions = async (): Promise<Session[]> => {
  const res = await axios.get("/sessions");
  return res.data;
};

export const getSessionsByFolderId = async (
  folderId: string
): Promise<Session[]> => {
  const res = await axios.get(`/folders/${folderId}/sessions`);
  return res.data.data.map(mapSessionFromApi);
};

export const fetchSessionById = async (sessionId: string): Promise<Session> => {
  const res = await axios.get(`/sessions/${sessionId}`);
  return mapSessionFromApi(res.data.data);
};

export const updateSession = async (
  sessionId: string,
  name: string
): Promise<Session> => {
  const res = await axios.put(`/sessions/${sessionId}`, { name });
  return res.data.data;
};

export const deleteSession = async (sessionId: string): Promise<string> => {
  const res = await axios.delete(`/sessions/${sessionId}`);
  return res.data.data;
};

export const mapSessionFromApi = (apiData: any): Session => ({
  id: apiData.id,
  name: apiData.Name,
  userId: apiData.UserId,
  folderId: apiData.FolderId,
  createdAt: apiData.CreatedAt,
  modifiedAt: apiData.ModifiedAt,
  queries: [],
  context: apiData.Context ?? null,
  contextMappings: apiData.ContextMappings ?? apiData.Context ?? null, 
});
