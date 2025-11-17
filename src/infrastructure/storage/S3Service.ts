import { injectable } from "inversify";
import {
  S3Client,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

@injectable()
export class S3Service {
  private client: S3Client;
  private bucket: string;
  private region: string;
  private useMinIO: boolean;
  private publicEndpoint?: string;

  constructor() {
    this.useMinIO = process.env.USE_MINIO === "true";
    this.region = process.env.AWS_REGION || "us-east-1";
    this.bucket = process.env.AWS_S3_BUCKET || "opportunity-attachments";

    const clientConfig: any = {
      region: this.region,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
      },
    };

    if (this.useMinIO) {
      clientConfig.endpoint = process.env.S3_ENDPOINT || "http://localhost:9000";
      clientConfig.forcePathStyle = true;
    }

    if (process.env.AWS_SESSION_TOKEN) {
      clientConfig.credentials.sessionToken = process.env.AWS_SESSION_TOKEN;
    }

    this.client = new S3Client(clientConfig);
    this.publicEndpoint = process.env.S3_PUBLIC_ENDPOINT;
  }

  buildFileKey(opportunityId: string, filename: string): string {
    const extension = filename.includes(".") ? filename.split(".").pop() : "";
    const key = `${opportunityId}/${randomUUID()}`;
    return extension ? `${key}.${extension}` : key;
  }

  async generatePresignedUploadUrl(
    key: string,
    expiresInSeconds: number = 900
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  async generatePresignedDownloadUrl(
    key: string,
    expiresInSeconds: number = 3600
  ): Promise<string> {
    if (this.useMinIO && this.publicEndpoint) {
      return `${this.publicEndpoint}/${this.bucket}/${key}`;
    }

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  async deleteFile(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    await this.client.send(command);
  }
}


