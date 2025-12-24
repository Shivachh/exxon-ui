import moment from "moment-timezone";

import { Folder } from "../data/folders";
import { SessionWithContext } from "../data/sessions";
import axios from "../utils/axiosInstance";

const BASE = "/folders";

export const fetchAllFolders = async (): Promise<
  Record<string, SessionWithContext[]>
> => {
  const res = await axios.get(`${BASE}/folders_with_sessions`);
  return res.data.data;
};

export const getFolderById = async (id: string): Promise<Folder> => {
  const res = await axios.get(`${BASE}/${id}`);
  return res.data.data;
};

export const createFolder = async (data: {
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
}): Promise<Folder> => {
  const res = await axios.post(BASE, data);
  return res.data.data;
};

export const updateFolder = async (
  id: string,
  data: {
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
): Promise<Folder> => {
  const res = await axios.put(`${BASE}/${id}`, data);
  return res.data.data;
};

export const renameFolder = async (
  id: string,
  newName: string
): Promise<Folder> => {
  const payload = { name: newName, Name: newName };
  const res = await axios.put(`${BASE}/${id}`, payload);
  return res.data.data;
};

export const deleteFolder = async (id: string): Promise<string> => {
  const res = await axios.delete(`${BASE}/${id}`);
  return res.data.data;
};

export const fetchFolderMetadata = async (): Promise<Folder[]> => {
  const res = await axios.get(BASE);
  return res.data.data;
};

export const generateTimeStamp = (): string => {
  const tz = moment.tz.guess();
  const now = moment().tz(tz);
  return `${now.format("YYYY-MM-DD h:mm:ss A z")}`;
};
