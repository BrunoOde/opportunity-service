import { OpportunityAttachment } from "../entities/OpportunityAttachment";

export interface IOpportunityAttachmentRepository {
  create(attachment: OpportunityAttachment): Promise<OpportunityAttachment>;
  find(attachmentFilters: any): Promise<OpportunityAttachment[]>;
  getById(idAttachment: string): Promise<OpportunityAttachment | null>;
  delete(idAttachment: string): Promise<boolean>;
}


