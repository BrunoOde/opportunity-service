import { OpportunityStage } from "../entities/Opportunity";

export interface InputOpportunityStageChange {
  toStage: OpportunityStage;
  description: string;
}

export interface OutputOpportunityStageChange {
  id: string;
  idUser: string;
  idOpportunity: string;
  userName: string;
  previousStage: string;
  newStage: string;
  changeDate: Date;
  description: string;
}


