import { BlockBlobClient, ContainerClient } from "@azure/storage-blob";
import { DocSourceCategoryType, FileType } from "../data/files";

// export function getBlockSize(fileSize: number): number {
//   const MB = 1024 * 1024;
//   if (fileSize <= 50 * MB) return 10 * MB;
//   return 50 * MB;
// }

export function getBlockSize(fileSize: number): number {
  const MB = 1024 * 1024;

  if (fileSize <= 20 * MB) return 4 * MB;
  if (fileSize <= 100 * MB) return 8 * MB;
  if (fileSize <= 500 * MB) return 16 * MB;
  return 32 * MB;
}

export async function uploadFile(
  file: File,
  sasUrl: string,
  batchId: string,
  docType: FileType,
  docSourceCategory: DocSourceCategoryType | null,
  metadata: object,
  onProgress?: (p: number) => void
) {
  const blockSize = getBlockSize(file.size);

  const containerClient = new ContainerClient(sasUrl);
  const blobClient = containerClient.getBlockBlobClient(
    `${docType}/${docSourceCategory}/${batchId}/${file.name}`
  );

  const totalChunks = Math.ceil(file.size / blockSize);
  let lastUploadedChunk = 0;

  console.log(`📂 Starting upload for ${file.name} (${file.size} bytes)`);
  console.log(`   ➡️ Block size: ${blockSize} bytes`);
  console.log(`   ➡️ Total chunks: ${totalChunks}`);

  await blobClient.uploadData(file, {
    blockSize,
    maxSingleShotSize: 40 * 1024 * 1024,
    concurrency: 5,
    onProgress: (ev) => {
      if (onProgress) {
        onProgress(Math.round((ev.loadedBytes / file.size) * 100));
      }

      const uploadedChunks = Math.floor(ev.loadedBytes / blockSize);
      if (uploadedChunks > lastUploadedChunk) {
        for (let i = lastUploadedChunk + 1; i <= uploadedChunks; i++) {
          console.log(
            `   📤 File: ${file.name} | Uploaded chunk ${i}/${totalChunks}`
          );
        }
        lastUploadedChunk = uploadedChunks;
      }
    },
    metadata: {
      doc_type: docType,
      doc_source_category: docSourceCategory || "",
      ...metadata,
    },
    blobHTTPHeaders: {
      blobContentType: file.type,
    },
  });

  console.log(`✅ Completed upload for ${file.name}`);
}
