//storage-service.ts

import fs from "fs";
import path from "path";
import { promisify } from "util";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const mkdir = promisify(fs.mkdir);
const writeFile = promisify(fs.writeFile);
const unlink = promisify(fs.unlink);
const readFile = promisify(fs.readFile);

export interface StorageFile {
  filename: string;
  path: string;
  size: number;
  uploadedAt: string;
}

export interface IStorageService {
  uploadFile(file: Express.Multer.File, prefix: string): Promise<StorageFile>;
  getFile(filePath: string): Promise<Buffer>;
  deleteFile(filePath: string): Promise<void>;
  getFileUrl(filePath: string): Promise<string>;
}

// Local filesystem storage
export class LocalStorageService implements IStorageService {
  private uploadDir: string;

  constructor() {
    this.uploadDir = path.join(process.cwd(), "uploads");
    this.ensureUploadDir();
  }

  private async ensureUploadDir() {
    try {
      await mkdir(this.uploadDir, { recursive: true });
    } catch (error) {
      console.error("Failed to create upload directory:", error);
    }
  }

  async uploadFile(file: Express.Multer.File, prefix: string): Promise<StorageFile> {
    const timestamp = Date.now();
    const filename = `${prefix}_${timestamp}_${file.originalname}`;
    const filePath = path.join(this.uploadDir, filename);

    await writeFile(filePath, file.buffer);

    return {
      filename: file.originalname,
      path: filename, // Store relative path
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
  }

  async getFile(filePath: string): Promise<Buffer> {
    const fullPath = path.join(this.uploadDir, filePath);
    return readFile(fullPath);
  }

  async deleteFile(filePath: string): Promise<void> {
    const fullPath = path.join(this.uploadDir, filePath);
    await unlink(fullPath);
  }

  async getFileUrl(filePath: string): Promise<string> {
    return `/api/files/${filePath}`;
  }
}

// S3 storage
export class S3StorageService implements IStorageService {
  private s3Client: S3Client;
  private bucket: string;

  constructor() {
    if (!process.env.S3_BUCKET || !process.env.S3_REGION) {
      throw new Error("S3_BUCKET and S3_REGION must be set for S3 storage");
    }

    this.bucket = process.env.S3_BUCKET;
    this.s3Client = new S3Client({
      region: process.env.S3_REGION,
      credentials: process.env.S3_ACCESS_KEY && process.env.S3_SECRET ? {
        accessKeyId: process.env.S3_ACCESS_KEY,
        secretAccessKey: process.env.S3_SECRET,
      } : undefined,
    });
  }

  async uploadFile(file: Express.Multer.File, prefix: string): Promise<StorageFile> {
    const timestamp = Date.now();
    const filename = `${prefix}/${timestamp}_${file.originalname}`;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: filename,
      Body: file.buffer,
      ContentType: file.mimetype,
    });

    await this.s3Client.send(command);

    return {
      filename: file.originalname,
      path: filename,
      size: file.size,
      uploadedAt: new Date().toISOString(),
    };
  }

  async getFile(filePath: string): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: filePath,
    });

    const response = await this.s3Client.send(command);
    const chunks: Uint8Array[] = [];
    
    if (!response.Body) {
      throw new Error("No file body returned from S3");
    }

    const stream = response.Body as any;
    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    return Buffer.concat(chunks);
  }

  async deleteFile(filePath: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: filePath,
    });

    await this.s3Client.send(command);
  }

  async getFileUrl(filePath: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: filePath,
    });

    return await getSignedUrl(this.s3Client, command, { expiresIn: 3600 });
  }
}

// Factory to create the appropriate storage service
export function createStorageService(): IStorageService {
  const storageType = process.env.STORAGE_TYPE || "local";

  if (storageType === "s3") {
    return new S3StorageService();
  }

  return new LocalStorageService();
}

export const storageService = createStorageService();
