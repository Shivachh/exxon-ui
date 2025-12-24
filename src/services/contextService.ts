import {
  ContextPayload,
  EquipmentClassNode,
  FoldersWithSessionsResponse,
  FolderWithSessions,
  HierarchicalOption,
  PbsNode,
  PbsNodeInput,
  SabNode,
  SabNodeInput,
  SessionContextLevel,
} from "../data/contexts";
import { SessionWithContext } from "../data/sessions";
import axios from "../utils/axiosInstance";

export async function fetchEquipmentClassRoots(): Promise<
  EquipmentClassNode[]
> {
  try {
    const res = await axios.get("/equipmentClass");
    return res.data.data;
  } catch (err) {
    console.error("Failed to fetch Equipment Class roots:", err);
    throw err;
  }
}

export async function fetchEquipmentClassByCode(
  code: string
): Promise<EquipmentClassNode[]> {
  try {
    const res = await axios.get(`/equipmentClass/${code}`);
    return res.data.data;
  } catch (err) {
    console.error(`Failed to fetch Equipment Class by code "${code}":`, err);
    throw err;
  }
}

export async function importEquipmentClassTree(
  nodes: EquipmentClassNode[]
): Promise<EquipmentClassNode> {
  try {
    const res = await axios.post("/equipmentClass/import", nodes);
    return res.data.data;
  } catch (err) {
    console.error("Failed to import Equipment Class tree:", err);
    throw err;
  }
}

export async function createSessionWithContext(
  payload: ContextPayload
): Promise<SessionWithContext> {
  try {
    const res = await axios.post("/sessions", payload);
    return res.data.data;
  } catch (err) {
    console.error("Failed to create session with context:", err);
    throw err;
  }
}

export async function fetchPBS(): Promise<HierarchicalOption[]> {
  const res = await axios.get("/pbs");
  return normalizeResponse(res.data.data);
}

export async function fetchSAB(): Promise<HierarchicalOption[]> {
  const res = await axios.get("/sab");
  return normalizeResponse(res.data.data);
}

export async function fetchEquipmentClass(): Promise<HierarchicalOption[]> {
  const res = await axios.get("/equipmentClass");
  return normalizeResponse(res.data.data);
}

export async function fetchFoldersWithSessions(): Promise<FoldersWithSessionsResponse> {
  const res = await axios.get("/folders/folders_with_sessions");
  return res.data;
}

export async function getFoldersWithSessionsList(): Promise<
  FolderWithSessions[]
> {
  const map = await fetchFoldersWithSessions();
  return Object.entries(map).map(([folderKey, sessions]) => ({
    folderKey,
    sessions,
  }));
}

function normalizeResponse(data: any): HierarchicalOption[] {
  const items = Array.isArray(data) ? data : data?.items || [];

  return items.map((item: any) => ({
    code: item.code ?? item.Code ?? 0,
    name: item.name ?? item.Name ?? "",
    description: item.description ?? item.Description ?? "",
    children: normalizeResponse(item.children ?? item.Children ?? []),
  }));
}

export function mapRawToSessionContextLevel(
  raw: HierarchicalOption[]
): SessionContextLevel[] {
  return raw.map(({ code, name, description, children }) => ({
    Code: String(code),
    Name: name ?? "",
    Description: description ?? "",
    Children: children ? mapRawToSessionContextLevel(children) : [],
  }));
}

export async function importPbsTree(
  nodes: PbsNodeInput[]
): Promise<PbsNodeInput> {
  try {
    const res = await axios.post("/pbs/import", nodes);
    return res.data;
  } catch (err) {
    console.error("Failed to import PBS tree:", err);
    throw err;
  }
}

export async function fetchPbsRoots(): Promise<PbsNode[]> {
  try {
    const res = await axios.get("/pbs");
    return res.data;
  } catch (err) {
    console.error("Failed to fetch PBS roots:", err);
    throw err;
  }
}

export async function fetchPbsByCode(code: string): Promise<PbsNode[]> {
  try {
    const res = await axios.get(`/pbs/${code}`);
    return res.data;
  } catch (err) {
    console.error(`Failed to fetch PBS by code "${code}":`, err);
    throw err;
  }
}

export async function importSabTree(
  nodes: SabNodeInput[]
): Promise<SabNodeInput> {
  try {
    const res = await axios.post("/sab/import", nodes);
    return res.data;
  } catch (err) {
    console.error("Failed to import SAB tree:", err);
    throw err;
  }
}

export async function fetchSabRoots(): Promise<SabNode[]> {
  try {
    const res = await axios.get("/sab");
    return res.data;
  } catch (err) {
    console.error("Failed to fetch SAB root nodes:", err);
    throw err;
  }
}

export async function fetchSabByCode(code: number): Promise<SabNode[]> {
  try {
    const res = await axios.get(`/sab/${code}`);
    return res.data;
  } catch (err) {
    console.error(`Failed to fetch SAB by code ${code}:`, err);
    throw err;
  }
}
