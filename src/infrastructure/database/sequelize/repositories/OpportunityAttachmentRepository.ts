import { injectable } from "inversify";
import { IOpportunityAttachmentRepository } from "../../../../core/interfaces/IOpportunityAttachmentRepository";
import { OpportunityAttachment } from "../../../../core/entities/OpportunityAttachment";
import { OpportunityAttachmentModel } from "../models/OpportunityAttachmentModel";

type AttachmentFilter = Partial<{
  id: string;
  idOpportunity: string;
}>;

@injectable()
export class OpportunityAttachmentRepository implements IOpportunityAttachmentRepository {
  async create(attachment: OpportunityAttachment): Promise<OpportunityAttachment> {
    const model = await OpportunityAttachmentModel.create({
      idUser: attachment.idUser,
      idOpportunity: attachment.idOpportunity,
      originalName: attachment.originalName,
      s3Key: attachment.s3Key,
      createdAt: new Date(),
    });

    return this.toEntity(model);
  }

  async find(attachmentFilters: AttachmentFilter): Promise<OpportunityAttachment[]> {
    const models = await OpportunityAttachmentModel.findAll({
      where: { ...attachmentFilters },
    });
    return models.map((model: OpportunityAttachmentModel) => this.toEntity(model));
  }

  async getById(idAttachment: string): Promise<OpportunityAttachment | null> {
    const model = await OpportunityAttachmentModel.findByPk(idAttachment);
    if (!model) return null;
    return this.toEntity(model);
  }

  async delete(idAttachment: string): Promise<boolean> {
    const deleted = await OpportunityAttachmentModel.destroy({ where: { id: idAttachment } });
    return deleted > 0;
  }

  private toEntity(model: OpportunityAttachmentModel): OpportunityAttachment {
    return new OpportunityAttachment(
      model.id,
      model.idUser,
      model.idOpportunity,
      model.originalName,
      model.s3Key
    );
  }
}


