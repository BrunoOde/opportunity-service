import { Opportunity, OpportunityStage } from "../entities/Opportunity";

export interface IOpportunityRepository {
  create(opportunity: Opportunity): Promise<Opportunity>;
  find(opportunityFilters: any): Promise<Opportunity[]>;
  findOpenOpportunities(): Promise<Opportunity[]>;
  update(idOpportunity: string, opportunity: Opportunity): Promise<Opportunity | null>;
  delete(idOpportunity: string): Promise<boolean>;
  deleteByAccountId(idAccount: string): Promise<number>;
  getOpportunitiesByStageInDateRange(
    idEnterprise: string,
    stage: OpportunityStage,
    startDate: Date,
    endDate: Date
  ): Promise<Opportunity[]>;
}


