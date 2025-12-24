import { ContextMappings, SessionContext } from "./contexts";
import { Query } from "./messages";

export interface Session {
  id: string;
  name: string;
  userId?: string;
  folderId: string;
  createdAt: string;
  modifiedAt: string;
  queries?: Query[];
  context?: SessionContext | null;
  contextMappings?: ContextMappings;
}

export interface SessionWithContext {
  id: string;
  UserId: string;
  FolderId: string;
  Name: string;
  Context: SessionContext;
  CreatedAt: string;
  ModifiedAt: string;
}

