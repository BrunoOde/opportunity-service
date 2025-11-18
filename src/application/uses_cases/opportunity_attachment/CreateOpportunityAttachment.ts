import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityAttachmentRepository } from "../../../core/interfaces/IOpportunityAttachmentRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import {
  InputOpportunityAttachment,
  OutputOpportunityAttachment,
} from "../../../core/dtos/OpportunityAttachmentDTO";
import { OpportunityAttachment } from "../../../core/entities/OpportunityAttachment";
import { AuditPublisher } from "../../../infrastructure/queue/AuditPublisher";

@injectable()
export class CreateOpportunityAttachment {
  constructor(
    @inject(TYPES.IOpportunityAttachmentRepository)
    private attachmentRepository: IOpportunityAttachmentRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository,
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository
  ) {}

  async execute(
    idUser: string,
    idOpportunity: string,
    inputOpportunityAttachment: InputOpportunityAttachment
  ): Promise<OutputOpportunityAttachment> {
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user) throw new HttpError("El usuario no existe en las réplicas.");

    const opportunity = await this.opportunityRepository
      .find({ id: idOpportunity })
      .then((opps) => opps[0]);
    if (!opportunity) throw new HttpError("La oportunidad no existe.", 404);

    const newAttachment = new OpportunityAttachment(
      null,
      idUser,
      idOpportunity,
      inputOpportunityAttachment.originalName,
      inputOpportunityAttachment.s3Key
    );
    const saved = await this.attachmentRepository.create(newAttachment);

    await AuditPublisher.logAttachmentAdded(
      idUser,
      idOpportunity,
      saved.id!,
      saved.originalName,
      user.email
    );

    return {
      id: saved.id!,
      idUser: saved.idUser,
      idOpportunity: saved.idOpportunity,
      originalName: saved.originalName,
      s3Key: saved.s3Key,
    };
  }
}


