import { BlobServiceClient } from "@azure/storage-blob";
import fs from "fs";

const AZURE_STORAGE_CONNECTION_STRING = process.env.AZURE_STORAGE_CONNECTION_STRING;
const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME;

class UploadService {
  constructor() {
    this.containerClient = AZURE_STORAGE_CONNECTION_STRING && containerName
      ? BlobServiceClient.fromConnectionString(AZURE_STORAGE_CONNECTION_STRING)
        .getContainerClient(containerName)
      : null;
  }

  getContainerClient() {
    if (!this.containerClient) {
      throw new Error('Azure Blob Storage is not configured');
    }
    return this.containerClient;
  }

  async uploadFile(file) {

    if (!file) {
      throw new Error("No file received.");
    }

    const filePath = file.path;
    const fileName = file.originalname;

    const blockBlobClient = this.getContainerClient().getBlockBlobClient(fileName);
    const fileBuffer = fs.readFileSync(filePath);

    await blockBlobClient.upload(fileBuffer, fileBuffer.length);

    return blockBlobClient.url;
  }

  async uploadBuffer(buffer, blobName, contentType) {
    if (!buffer || !blobName) throw new Error("No file received.");
    const blockBlobClient = this.getContainerClient().getBlockBlobClient(blobName);
    await blockBlobClient.uploadData(buffer, {
      blobHTTPHeaders: { blobContentType: contentType }
    });
    return blockBlobClient.url;
  }

  async deleteFile(blobUrl) {
    if (!blobUrl) return;
    const url = new URL(blobUrl);
    const containerClient = this.getContainerClient();
    const containerPrefix = `/${containerClient.containerName}/`;
    const prefixIndex = url.pathname.indexOf(containerPrefix);
    if (prefixIndex === -1) throw new Error("Invalid blob URL.");
    const blobName = decodeURIComponent(url.pathname.slice(prefixIndex + containerPrefix.length));
    await containerClient.deleteBlob(blobName);
  }
}

export default new UploadService();
