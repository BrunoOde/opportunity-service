import { OpportunityStage } from "./Opportunity";

export class OpportunityStageChange {
  constructor(
    public id: string | null,
    public idUser: string,
    public idOpportunity: string,
    public fromStage: OpportunityStage | null,
    public toStage: OpportunityStage,
    public description: string,
    public changeDate: Date
  ) {}
}


