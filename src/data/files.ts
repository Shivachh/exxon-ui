import { FileWithPath } from "@mantine/dropzone";

export interface UploadStatusItem {
  fileName: string;
  status: string;
  batchId?: string;
}

export interface DocumentItem {
  id: string;
  doc_id: string;
  doc_name: string;
  doc_title: string;
  doc_type: FileType;
  status: string;
  blod_path: string;
}

export interface FetchDocumentsResult {
  status: string;
  data: {
    current_page: number;
    limit: number;
    total_items: number;
    total_pages: number;
    continuation_token?: Record<string, any> | null;
    items: DocumentItem[];
  } | null;
}

// export const FILE_TYPES = ["GP", "DP", "JEP", "CEM", "CEP", "PTG"] as const;
// export type FileType = (typeof FILE_TYPES)[number];
// export type FileActionType = "skip" | "overwrite";

// export const dataSourceOptions = [
//   { value: "JEP" as FileType, label: "Joint Execution Procedures (JEP)" },
//   { value: "GP" as FileType, label: "Global Practices (GP)" },
//   { value: "DP" as FileType, label: "Design Practices (DP)" },
//   { value: "CEM" as FileType, label: "Cost Estimating Manual (CEM)" },
//   { value: "CEP" as FileType, label: "Cost Engineering Practices (CEP)" },
//   {
//     value: "PTG" as FileType,
//     label: "Polypropylene technology guidelines (PTG)",
//   },
// ];

export const FILE_TYPE_META = {
  GP: "Global Practices (GP)",
  DP: "Design Practices (DP)",
  JEP: "Joint Execution Procedures (JEP)",
  CEM: "Cost Estimating Manual (CEM)",
  CEP: "Cost Engineering Practices (CEP)",
  PTG: "Polypropylene technology guidelines (PTG)",
} as const;

export const DOC_SOURCE_CATEGORY_TYPE_META = {
  TM: "Technology Manual (TM)",
  BP: "Best Practices (BP)",
} as const;

export type FileType = keyof typeof FILE_TYPE_META;
export type DocSourceCategoryType = keyof typeof DOC_SOURCE_CATEGORY_TYPE_META;
export type FileActionType = "skip" | "overwrite";

export const dataSourceOptions = Object.entries(FILE_TYPE_META).map(
  ([value, label]) => ({
    value: value as FileType,
    label,
  })
);

export const dataSourceCategoryOptions = Object.entries(
  DOC_SOURCE_CATEGORY_TYPE_META
).map(([value, label]) => ({
  value: value as DocSourceCategoryType,
  label,
}));

export type FileStatus =
  | ""
  | "upload"
  | "success"
  | "failed"
  | "processing"
  | "aborted"
  | "cancelled"
  | "skipped"
  | "overwrite";

export type StorageStatus =
  | "default"
  | "already_exists"
  | "failed"
  | "server_error"
  | "not_found";

export interface FileStorage {
  doc_name: string;
  doc_type: FileType;
  doc_source_category?: DocSourceCategoryType;
}

export type FileWithMeta = {
  id: string;
  file: FileWithPath;
  progress: number;
  status: FileStatus;
  storageStatus: StorageStatus;
};

export type overallStatusType =
  | "not_checked"
  | "checking"
  | "checked"
  | "failed";

export interface filesStorageStatusType {
  overallStatus: overallStatusType;
  files: (FileStorage & { doc_status: StorageStatus })[];
}

export interface FileItemProps {
  dataSource: FileType | null;
  activeFilesItems: FileWithMeta[];
  uploading: boolean;
  cancelFile: (id: string) => void;
  updateFileStatus: (id: string, action: FileActionType) => void;
  filesStorageStatus: filesStorageStatusType;
  overallProgress: number;
  handleCheckFilesStatus: () => Promise<void>;
  uploadFilesInBulk: () => void;
}

export interface AddFilesProps {
  dataSource: FileType | null;
  setDataSource: (value: FileType | null) => void;
  docSourceCategory: DocSourceCategoryType | null;
  setDocSourceCategory: (value: DocSourceCategoryType | null) => void;
  onDrop: (acceptedFiles: File[]) => void;
  activeFiles: FileWithMeta[];
  setFiles: React.Dispatch<React.SetStateAction<FileWithMeta[]>>;
  cancelFile: (id: string) => void;
}

export interface VerifyFilesProps {
  activeFiles: FileWithMeta[];
  dataSource: FileType | null;
  docSourceCategory: DocSourceCategoryType | null;
  filesStorageStatus: filesStorageStatusType;
  updateFileStatus: (id: string, action: FileActionType) => void;
  handleCheckFilesStatus: () => Promise<void>;
  setFiles: React.Dispatch<React.SetStateAction<FileWithMeta[]>>;
  cancelFile: (id: string) => void;
}

export interface BeginUploadProps {
  activeFiles: FileWithMeta[];
  overallProgress: number;
  cancelFile: (id: string) => void;
}

export const BATCHES_KEY = "emassist-files-batches";
export interface BatchItem {
  batchId: string;
  sourceType: string;
  docSourceCategory: string | null;
  timestamp: number;
}

export type BatchesDataStatusType =
  | "not_checked"
  | "checking"
  | "checked"
  | "failed";
export interface BatchesData {
  status: BatchesDataStatusType;
  items: {
    batch_id: string;
    doc_type?: FileType;
    statuses?: Record<string, number>;
    error?: boolean;
    timestamp: number;
  }[];
}

export interface BatchStatusPropsType {
  fetchAllBatchStatuses: () => Promise<void>;
  batchesData: BatchesData;
}

export interface deleteDocPropsType {
  id: string;
  doc_id: string;
  doc_name: string;
  deleted?: boolean;
}
