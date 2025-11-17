import { OpportunityStageChange } from "../entities/OpportunityStageChange";

export interface IOpportunityStageChangeRepository {
  create(stageChange: OpportunityStageChange): Promise<OpportunityStageChange>;
  find(stageChangeFilters: any): Promise<OpportunityStageChange[]>;
  findByStageAndDateRange(
    stage: string,
    startDate: Date,
    endDate: Date
  ): Promise<OpportunityStageChange[]>;
}


