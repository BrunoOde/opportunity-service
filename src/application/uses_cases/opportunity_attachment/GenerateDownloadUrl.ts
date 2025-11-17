import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { S3Service } from "../../../infrastructure/storage/S3Service";
import { IOpportunityAttachmentRepository } from "../../../core/interfaces/IOpportunityAttachmentRepository";

@injectable()
export class GenerateDownloadUrl {
  constructor(
    @inject(TYPES.S3Service) private s3Service: S3Service,
    @inject(TYPES.IOpportunityAttachmentRepository)
    private attachmentRepository: IOpportunityAttachmentRepository
  ) {}

  async execute(
    attachmentId: string
  ): Promise<{ downloadUrl: string; filename: string }> {
    const attachment = await this.attachmentRepository.getById(attachmentId);
    if (!attachment) {
      throw new HttpError("Attachment no encontrado.", 404);
    }

    const downloadUrl = await this.s3Service.generatePresignedDownloadUrl(
      attachment.s3Key,
      3600
    );

    return {
      downloadUrl,
      filename: attachment.originalName,
    };
  }
}


