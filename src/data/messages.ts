export interface FeedbackPayloadType {
  key_Activity?: string | null;
  user_rating?: string | null;
  time_saved_minutes?: string | null;
  text_rating?: string | null;
  comments?: string | null;
}

export type ChatStatus = "failed" | "success" | "timeout";
export interface Message {
  id?: string;
  role: "user" | "assistant" | "loading";
  query: string;
  content: string | RichContent;
  contentType?: "rich" | "markdown" | "typing";
  feedback?: FeedbackPayloadType;
  createdAt?: string;
  modifiedAt?: string;
  responseTimeMs?: number | null;
  streaming?: boolean;
  tracing: Record<string, any>[];
  tracingDone?: boolean;
  followup_queries?: string[];
  status?: ChatStatus;
}

export interface RichContent {
  title: string;
  sections: RichContentSection[];
  answer?: string;
}

export interface RichContentSection {
  heading: string;
  items?: { title: string; description: string }[];
  bullets?: string[];
  references?: { label: string; value: string }[];
  docId?: string;
  docPath?: string;
  chunkTitle?: string;
  pageNumber: number;
  referenceType?: string;
  title?: string;
  displayTitle?: string;
  referenceNumber?: number;
}

export interface RawChat {
  id: string;
  SessionId: string;
  UserId: string;
  status: ChatStatus;
  query: string;
  response: string;
  query_response_time: number | null;
  thinking_data: Array<Record<string, any>> | null;
  ai_full_response: any;
  followup_queries: string[];
  references: ReferenceSection[];
  feedback: any;
  CreatedAt: string;
  ModifiedAt: string;
}

export interface Query {
  payload: string;
  response?: {
    id: string;
    payload: string;
    sections?: Section[];
    feedback?: FeedbackPayloadType;
  };
}

export type Section = {
  docId?: string;
  chunkTitle?: string;
  docPath?: string;
  DocPath?: string;
  doc_path?: string;
  title?: string;
  pageNumber?: number;
  referenceType?: string;
  SectionId?: number;
  displayTitle?: string;
  referenceNumber?: number;
};

export type RenderedCitation = {
  number?: number;
  label: string;
  pageNumber: number;
  docPath: string;
};

export type ReferenceSection = {
  docId?: string;
  docPath?: string;
  chunkTitle?: string;
  pageNumber?: number;
  title?: string;
  displayTitle?: string;
  referenceType?: string;
  SectionId?: number;
  referenceNumber?: number;
};

export interface citationclickpayload {
  url: string;
  docPath: string;
  title?: string;
  msgIndex?: number;
  pageNumber?: number;
}

export const RolesAndQueries = {
  "Process Design Engineer": [
    "Which GPs govern flare systems for a crude refinery?",
    "How do I determine the optimal number of distillation stages for the crude column?",
    "What are key considerations for sizing cooling water system for a crude unit?",
  ],
  "Cost Engineer": [
    "What are the standard cost estimation methodologies for a grassroots refinery project?",
    "How can I reduce the cost impact of material selection for piping systems?",
    "Need cost estimates for installing corrosion monitoring facility. Include material and manhour in the requirement.",
  ],
  "Execution Engineer": [
    "Which codes govern welding quality for refinery piping systems?",
    "How do pre-fabrication and modularization improve execution efficiency?",
    "Tell me about Emergency preparedness and response procedure with respect to Safety, Security, Health, Environmental Work Management.",
  ],
  "Polypropylene Engineer": [
    "What are the key process parameters for polypropylene reactor operation?",
    "What strategies help minimize polymer degradation during processing?",
    "How catalyst is prepared in spheripol technology?",
  ],
};

export type Role = keyof typeof RolesAndQueries;
