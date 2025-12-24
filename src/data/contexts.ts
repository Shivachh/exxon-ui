import { SessionWithContext } from "./sessions";

export interface ContextPayload {
  iso: string;
  projectName: string;
  projectType: string;
  location: string;
  emcapsStage: string;
  folder: string;
  sessionId: string;
}


export interface HierarchicalOption {
  code: number;
  name: string;
  description?: string;
  children: HierarchicalOption[];
}


export interface SessionContextLevel {
  Code: string;
  Name: string;
  Description: string;
  Children?: SessionContextLevel[];
}

export type ContextMappings = {
  PBSLevel1?: SessionContextLevel;
  PBSLevel2?: SessionContextLevel;
  SABLevel1?: SessionContextLevel;
  SABLevel2?: SessionContextLevel;
  ECLevel1?: SessionContextLevel[];
  ECLevel2?: SessionContextLevel[];
};


export interface SessionContext {
  PBSLevel1: SessionContextLevel;
  PBSLevel2: SessionContextLevel;
  SABLevel1: SessionContextLevel;
  SABLevel2: SessionContextLevel;
  ECLevel1: SessionContextLevel[];
  ECLevel2: SessionContextLevel[];
  location?: string;
  projectName?: string;
  projectType?: string;
  emcapsStage?: string;
}


export interface SabNodeInput {
  Code: number;
  Name: string;
  Description: string;
  Children: SabNodeInput[];
}


export type FoldersWithSessionsResponse = Record<string, SessionWithContext[]>;

export interface FolderWithSessions {
  folderKey: string;
  sessions: SessionWithContext[];
}

export interface PbsNodeInput {
  Code: string;
  Name: string;
  Description: string;
  Children: PbsNodeInput[];
}
export interface PbsNode {
  Code: string;
  Name: string;
  Description: string;
  Children: PbsNode[];
}

export interface SabNode {
  Code: number;
  Name: string;
  Description: string;
  Children: SabNode[];
}

export interface EquipmentClassNode {
  Code: string;
  Name: string;
  Description: string;
  Children: EquipmentClassNode[];
}

