import {
  BATCHES_KEY,
  BatchItem,
  deleteDocPropsType,
  FetchDocumentsResult,
  FileStorage,
  FileType,
} from "../data/files";
import axiosCore from "axios";
import axios from "../utils/axiosInstance";

export async function fetchDocuments(
  docType: FileType,
  page: number,
  limit: number,
  continuationToken?: Record<string, any> | null,
  fileName?: string,
  startDate?: string | null,
  endDate?: string | null,
  options: { signal?: AbortSignal } = {}
): Promise<FetchDocumentsResult> {
  try {
    const params: any = { page, limit };

    if (fileName) {
      params.file_name = fileName;
    }

    if (page > 1 && continuationToken) {
      params.continuation_token = JSON.stringify(continuationToken);
    }

    if (startDate) {
      params.start_date = startDate;
    }

    if (endDate) {
      params.end_date = endDate;
    }

    const res = await axios.get(`/storage/get_documents/${docType}`, {
      params,
      signal: options.signal,
    });

    if (res.data?.status !== "success") {
      throw new Error(res.data?.message || "Unknown fetch error");
    }

    return res.data;
  } catch (error: any) {
    // const message =
    //   error?.response?.data?.message ||
    //   error?.response?.data?.detail?.[0]?.msg ||
    //   error?.message ||
    //   "Failed to fetch documents.";
    // throw new Error(message);
    return { status: "failed", data: null };
  }
}

export async function uploadDocuments(
  files: File[],
  batchId: string,
  documentType: string,
  options?: {
    signal?: AbortSignal;
    onUploadProgress?: (pct: number) => void;
    overwrite?: boolean;
    newVersion?: boolean;
  }
): Promise<any> {
  try {
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    formData.append("BatchId", batchId);
    formData.append("DocumentType", documentType);

    if (options?.overwrite) formData.append("Overwrite", "true");
    if (options?.newVersion) formData.append("NewVersion", "true");

    const res = await axios.post("/storage/upload", formData, {
      signal: options?.signal,
      onUploadProgress: (event) => {
        if (options?.onUploadProgress && event.total) {
          const pct = Math.round((event.loaded / event.total) * 100);
          options.onUploadProgress(pct);
        }
      },
    });

    return res.data;
  } catch (error: any) {
    if (axiosCore.isCancel(error)) {
      throw new DOMException("Upload cancelled", "AbortError");
    }
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.detail?.[0]?.msg ||
      error?.message ||
      "Upload failed due to server error.";
    throw new Error(message);
  }
}

export async function getUploadStatus(
  batchId: string
): Promise<{ status: string; data: any[] }> {
  try {
    const res = await axios.get(`/storage/get_files_status/${batchId}`);
    return res.data;
  } catch (error: any) {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.detail?.[0]?.msg ||
      "Failed to retrieve upload status.";
    throw new Error(message);
  }
}

export async function getAllBatchStatuses(
  batchIds: string[]
): Promise<{ status: string; data: any[] }> {
  try {
    const res = await axios.post(`/storage/batch_statuses`, batchIds);
    return res.data;
  } catch (error: any) {
    // const message =
    //   error?.response?.data?.message ||
    //   error?.response?.data?.detail?.[0]?.msg ||
    //   "Failed to retrieve upload status.";
    // // throw new Error(message);
    return { status: "failed", data: [] };
  }
}

export async function getAllDocTypeCounts(): Promise<{
  status: string;
  data: any;
}> {
  try {
    const res = await axios.get(`/storage/get_all_doc_type_counts`);
    return res.data;
  } catch (error: any) {
    // const message =
    //   error?.response?.data?.message ||
    //   error?.response?.data?.detail?.[0]?.msg ||
    //   "Failed to retrieve all document types counts.";
    // throw new Error(message);
    return { status: "failed", data: {} };
  }
}

export async function deleteDocument(
  docIds: deleteDocPropsType[],
  docType: FileType
): Promise<{
  status: string;
  data: any;
}> {
  try {
    const res = await axios.post(
      `/storage/delete_documents?doc_type=${docType}`,
      docIds
    );
    if (res.data?.status !== "success") {
      throw new Error(res.data?.message || "Delete failed");
    }
    return res.data;
  } catch (error: any) {
    // console.log("deleteDocument error---", error);
    // const message =
    //   error?.response?.data?.message ||
    //   error?.response?.data?.detail?.[0]?.msg ||
    //   error?.message ||
    //   "Delete failed due to server error.";
    // throw new Error(message);
    return { status: "failed", data: "" };
  }
}

export async function generateBulkSASUrl(): Promise<{
  status: string;
  data: any;
}> {
  try {
    const res = await axios.get(`/storage/get_bulk_sas`);
    return res.data;
  } catch (error: any) {
    // const message =
    //   error?.response?.data?.message ||
    //   error?.response?.data?.detail?.[0]?.msg ||
    //   "Failed to generate bulk SAS url.";
    // throw new Error(message);
    return { status: "failed", data: "" };
  }
}

export async function checkDocStatus(payload: FileStorage[]): Promise<{
  status: string;
  data: any;
}> {
  try {
    const res = await axios.post(`/storage/check_docs_statuses`, payload);
    return res.data;
  } catch (error: any) {
    // const message =
    //   error?.response?.data?.message ||
    //   error?.response?.data?.detail?.[0]?.msg ||
    //   "Failed to check docs statuses.";
    // throw new Error(message);
    return { status: "failed", data: [] };
  }
}

export function getBatches(): BatchItem[] {
  try {
    return JSON.parse(localStorage.getItem(BATCHES_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addBatch(batch: BatchItem) {
  const existing = getBatches();

  const updated = [
    batch,
    ...existing.filter((b) => b.batchId !== batch.batchId),
  ];

  localStorage.setItem(BATCHES_KEY, JSON.stringify(updated));
}

export function removeBatch(batchId: string) {
  const existing = getBatches().filter((b) => b.batchId !== batchId);
  localStorage.setItem(BATCHES_KEY, JSON.stringify(existing));
}

export function clearBatches() {
  localStorage.removeItem(BATCHES_KEY);
}
