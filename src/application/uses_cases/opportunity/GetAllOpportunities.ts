import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { IAccountReplicaRepository } from "../../../core/interfaces/IAccountReplicaRepository";
import { OutputOpportunity } from "../../../core/dtos/OpportunityDTO";
import { ITeamReplicaRepository } from "../../../core/interfaces/ITeamReplicaRepository";

@injectable()
export class GetAllOpportunities {
  constructor(
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository,
    @inject(TYPES.IAccountReplicaRepository)
    private accountReplicaRepository: IAccountReplicaRepository,
    @inject(TYPES.ITeamReplicaRepository)
    private teamReplicaRepository: ITeamReplicaRepository
  ) {}

  async execute(idUser: string): Promise<OutputOpportunity[]> {
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user)
      throw new HttpError(
        "El usuario con el cual se intenta acceder a las oportunidades no existe en las réplicas."
      );
    if (!user.idEnterprise)
      throw new HttpError("El usuario no está asociado a una empresa.", 400);

    const accounts = await this.accountReplicaRepository.findAllByEnterprise(
      user.idEnterprise
    );

    const results: OutputOpportunity[] = [];
    for (const account of accounts) {
      const opportunities = await this.opportunityRepository.find({ idAccount: account.id });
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
    }

    return results;
  }
}


