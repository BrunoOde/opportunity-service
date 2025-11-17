import { OpportunityStage } from "../entities/Opportunity";

export interface InputOpportunity {
  idAccount: string;
  description: string;
  stage: OpportunityStage;
  estimatedValue: number;
  expectedCloseDate: Date;
  idTeam?: string | null;
}

export interface UpdatedOpportunity {
  idAccount?: string;
  description?: string;
  stage?: OpportunityStage;
  estimatedValue?: number;
  expectedCloseDate?: Date;
  idTeam?: string | null;
}

export interface OutputOpportunity {
  id: string;
  idUser: string;
  idEnterprise: string;
  idAccount: string;
  idTeam: string | null;
  description: string;
  stage: OpportunityStage;
  estimatedValue: number;
  expectedCloseDate: Date;
  updatedAt?: Date;
  teamName?: string | null;
}

