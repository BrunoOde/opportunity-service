import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import { IOpportunityStageChangeRepository } from "../../../core/interfaces/IOpportunityStageChangeRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { IAccountReplicaRepository } from "../../../core/interfaces/IAccountReplicaRepository";
import { ITeamReplicaRepository } from "../../../core/interfaces/ITeamReplicaRepository";
import { InputOpportunity, OutputOpportunity } from "../../../core/dtos/OpportunityDTO";
import { Opportunity } from "../../../core/entities/Opportunity";
import { OpportunityStageChange } from "../../../core/entities/OpportunityStageChange";
import { AuditPublisher } from "../../../infrastructure/queue/AuditPublisher";

@injectable()
export class CreateOpportunity {
  constructor(
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository,
    @inject(TYPES.IOpportunityStageChangeRepository)
    private stageChangeRepository: IOpportunityStageChangeRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository,
    @inject(TYPES.IAccountReplicaRepository)
    private accountReplicaRepository: IAccountReplicaRepository,
    @inject(TYPES.ITeamReplicaRepository)
    private teamReplicaRepository: ITeamReplicaRepository
  ) {}

  async execute(idUser: string, inputOpportunity: InputOpportunity): Promise<OutputOpportunity> {
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user)
      throw new HttpError(
        "El usuario con el cual se intenta crear la oportunidad no existe en las réplicas."
      );
    if (!user.idEnterprise)
      throw new HttpError("El usuario no está asociado a una empresa.", 400);

    const account = await this.accountReplicaRepository.findById(inputOpportunity.idAccount);
    if (!account)
      throw new HttpError("La cuenta con la cual se intenta crear la oportunidad no existe.", 404);

    if (account.idEnterprise !== user.idEnterprise) {
      throw new HttpError(
        "La cuenta con la cual se intenta crear la oportunidad no pertenece a la empresa del usuario.",
        403
      );
    }

    let idTeam: string | null = null;
    if (typeof inputOpportunity.idTeam !== "undefined") {
      if (inputOpportunity.idTeam) {
        const team = await this.teamReplicaRepository.findById(inputOpportunity.idTeam);
        if (!team) throw new HttpError("El equipo indicado no existe.", 404);
        if (team.idEnterprise !== user.idEnterprise)
          throw new HttpError("El equipo no pertenece a la empresa del usuario.", 403);
        idTeam = team.id;
      } else {
        idTeam = null;
      }
    }

    const newOpportunity = new Opportunity(
      null,
      idUser,
      user.idEnterprise,
      idTeam,
      inputOpportunity.idAccount,
      inputOpportunity.description,
      inputOpportunity.stage,
      inputOpportunity.estimatedValue,
      inputOpportunity.expectedCloseDate
    );

    const saved = await this.opportunityRepository.create(newOpportunity);

    const initialStageChange = new OpportunityStageChange(
      null,
      idUser,
      saved.id!,
      null,
      inputOpportunity.stage,
      `Oportunidad creada en etapa ${inputOpportunity.stage}`,
      new Date()
    );
    await this.stageChangeRepository.create(initialStageChange);

    let teamName: string | null = null;
    if (saved.idTeam) {
      const team = await this.teamReplicaRepository.findById(saved.idTeam);
      teamName = team ? team.name : null;
    }

    await AuditPublisher.logOpportunityCreated(idUser, {
      id: saved.id,
      title: saved.description,
      value: saved.estimatedValue,
      idEnterprise: saved.idEnterprise,
      idAccount: saved.idAccount,
      stage: saved.stage,
    }, user.email);

    return {
      id: saved.id!,
      idUser: saved.idUser,
      idEnterprise: saved.idEnterprise,
      idTeam: saved.idTeam,
      idAccount: saved.idAccount,
      description: saved.description,
      stage: saved.stage,
      estimatedValue: saved.estimatedValue,
      expectedCloseDate: saved.expectedCloseDate,
      teamName,
    };
  }
}

