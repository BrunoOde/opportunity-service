import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { S3Service } from "../../../infrastructure/storage/S3Service";

@injectable()
export class GenerateUploadUrl {
  constructor(@inject(TYPES.S3Service) private s3Service: S3Service) {}

  async execute(
    opportunityId: string,
    filename: string
  ): Promise<{ uploadUrl: string; fileKey: string }> {
    const fileKey = this.s3Service.buildFileKey(opportunityId, filename);
    const uploadUrl = await this.s3Service.generatePresignedUploadUrl(fileKey, 900);

    return {
      uploadUrl,
      fileKey,
    };
  }
}


