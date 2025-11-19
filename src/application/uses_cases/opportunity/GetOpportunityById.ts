import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { ITeamReplicaRepository } from "../../../core/interfaces/ITeamReplicaRepository";
import { OutputOpportunity } from "../../../core/dtos/OpportunityDTO";

@injectable()
export class GetOpportunityById {
  constructor(
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository,
    @inject(TYPES.ITeamReplicaRepository)
    private teamReplicaRepository: ITeamReplicaRepository
  ) {}

  async execute(idUser: string, idOpportunity: string): Promise<OutputOpportunity> {
    // Check if <user> exists.
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user) throw new HttpError('El usuario con el cual se intenta acceder a la oportunidad no existe en las réplicas.', 404);

    // Validate that user has an enterprise.
    if (!user.idEnterprise) throw new HttpError("El usuario no pertenece a ninguna empresa.", 400);

    // Check if <opportunity> exists and belongs to the same enterprise.
    const opportunity = await this.opportunityRepository
      .find({ idEnterprise: user.idEnterprise, id: idOpportunity })
      .then((opportunities) => opportunities[0]);
    if (!opportunity) throw new HttpError("La oportunidad no existe o no pertenece a tu empresa.", 404);

    // Get team name if opportunity has a team assigned.
    let teamName: string | null = null;
    if (opportunity.idTeam) {
      const team = await this.teamReplicaRepository.findById(opportunity.idTeam);
      teamName = team ? team.name : null;
    }

    return {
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
    };
  }

  /**
   * Versión interna que no requiere verificación de usuario
   * Usada por servicios internos como notification-service
   */
  async executeInternal(idOpportunity: string): Promise<OutputOpportunity> {
    const opportunity = await this.opportunityRepository
      .find({ id: idOpportunity })
      .then((opps) => opps[0]);

    if (!opportunity) throw new HttpError("La oportunidad no existe.", 404);

    let teamName: string | null = null;
    if (opportunity.idTeam) {
      const team = await this.teamReplicaRepository.findById(opportunity.idTeam);
      teamName = team ? team.name : null;
    }

    return {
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
    };
  }
}


