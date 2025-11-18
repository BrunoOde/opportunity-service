import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityAttachmentRepository } from "../../../core/interfaces/IOpportunityAttachmentRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import { S3Service } from "../../../infrastructure/storage/S3Service";
import { AuditPublisher } from "../../../infrastructure/queue/AuditPublisher";

@injectable()
export class DeleteOpportunityAttachment {
  constructor(
    @inject(TYPES.IOpportunityAttachmentRepository)
    private attachmentRepository: IOpportunityAttachmentRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository,
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository,
    @inject(TYPES.S3Service) private s3Service: S3Service
  ) {}

  async execute(
    idUser: string,
    idOpportunity: string,
    idAttachment: string
  ): Promise<boolean> {
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user) throw new HttpError("El usuario no existe en las réplicas.");

    const opportunity = await this.opportunityRepository
      .find({ id: idOpportunity })
      .then((opps) => opps[0]);
    if (!opportunity) throw new HttpError("La oportunidad no existe.", 404);

    const attachment = await this.attachmentRepository
      .find({ id: idAttachment })
      .then((atts) => atts[0]);
    if (!attachment) throw new HttpError("El archivo no existe.", 404);

    try {
      await this.s3Service.deleteFile(attachment.s3Key);
    } catch (error) {
      console.error("Error al eliminar archivo de S3:", error);
    }

    const deleted = await this.attachmentRepository.delete(idAttachment);

    if (deleted) {
      await AuditPublisher.logAttachmentDeleted(
        idUser,
        idOpportunity,
        idAttachment,
        attachment.originalName,
        user.email
      );
    }

    return deleted;
  }
}


