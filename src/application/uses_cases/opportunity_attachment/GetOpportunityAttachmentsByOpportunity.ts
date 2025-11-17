import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityAttachmentRepository } from "../../../core/interfaces/IOpportunityAttachmentRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { OutputOpportunityAttachment } from "../../../core/dtos/OpportunityAttachmentDTO";

@injectable()
export class GetOpportunityAttachmentsByOpportunity {
  constructor(
    @inject(TYPES.IOpportunityAttachmentRepository)
    private attachmentRepository: IOpportunityAttachmentRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository
  ) {}

  async execute(idUser: string, idOpportunity: string): Promise<OutputOpportunityAttachment[]> {
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user) throw new HttpError("El usuario no existe en las réplicas.");

    const attachments = await this.attachmentRepository.find({ idOpportunity });

    return attachments.map((attachment) => ({
      id: attachment.id!,
      idUser: attachment.idUser,
      idOpportunity: attachment.idOpportunity,
      originalName: attachment.originalName,
      s3Key: attachment.s3Key,
    }));
  }
}


