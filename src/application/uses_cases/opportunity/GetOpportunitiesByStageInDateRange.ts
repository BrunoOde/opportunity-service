import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import { OpportunityStage } from "../../../core/entities/Opportunity";
import { OutputOpportunity } from "../../../core/dtos/OpportunityDTO";
import { ITeamReplicaRepository } from "../../../core/interfaces/ITeamReplicaRepository";
import { HttpError } from "../../../presentation/Exceptions/HttpErrors";

const VALID_STAGES: OpportunityStage[] = [
  "Preparación",
  "Presentación",
  "Negociación",
  "Venta",
  "No Venta",
];

@injectable()
export class GetOpportunitiesByStageInDateRange {
  constructor(
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository,
    @inject(TYPES.ITeamReplicaRepository)
    private teamReplicaRepository: ITeamReplicaRepository
  ) {}

  async execute(
    idEnterprise: string,
    stage: string,
    startDate: string,
    endDate: string
  ): Promise<OutputOpportunity[]> {
    
    if (!VALID_STAGES.includes(stage as OpportunityStage)) {
      throw new HttpError("El formato de 'stage' es inválido.");
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new HttpError("El formato de 'startDate' o 'endDate' es inválido.");
    }
    if (start > end) {
      throw new HttpError("'startDate' no puede ser mayor a 'endDate'.");
    }

    const opportunities = await this.opportunityRepository.getOpportunitiesByStageInDateRange(
      idEnterprise,
      stage as OpportunityStage,
      start,
      end
    );

    const results: OutputOpportunity[] = [];
    for (const opportunity of opportunities) {
      let teamName: string | null = null;
      if (opportunity.idTeam) {
        const team = await this.teamReplicaRepository.findById(opportunity.idTeam);
        teamName = team ? team.name : null;
      }

      results.push({
        id: opportunity.id!,
        idUser: opportunity.idUser,
        idEnterprise: opportunity.idEnterprise,
        idTeam: opportunity.idTeam ?? null,
        idAccount: opportunity.idAccount,
        description: opportunity.description,
        stage: opportunity.stage,
        estimatedValue: opportunity.estimatedValue,
        expectedCloseDate: opportunity.expectedCloseDate,
        updatedAt: opportunity.updatedAt,
        teamName,
      });
    }

    return results;
  }
}


