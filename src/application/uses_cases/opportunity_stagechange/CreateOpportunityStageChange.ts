import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityStageChangeRepository } from "../../../core/interfaces/IOpportunityStageChangeRepository";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { InputOpportunityStageChange } from "../../../core/dtos/OpportunityStageChangeDTO";
import { OpportunityStageChange } from "../../../core/entities/OpportunityStageChange";
import { OutputOpportunity } from "../../../core/dtos/OpportunityDTO";
import { ITeamReplicaRepository } from "../../../core/interfaces/ITeamReplicaRepository";
import { AuditPublisher } from "../../../infrastructure/queue/AuditPublisher";
import { NotificationPublisher } from "../../../infrastructure/queue/NotificationPublisher";

@injectable()
export class CreateOpportunityStageChange {
  constructor(
    @inject(TYPES.IOpportunityStageChangeRepository)
    private stageChangeRepository: IOpportunityStageChangeRepository,
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository,
    @inject(TYPES.ITeamReplicaRepository)
    private teamReplicaRepository: ITeamReplicaRepository
  ) {}

  async execute(
    idUser: string,
    idOpportunity: string,
    input: InputOpportunityStageChange
  ): Promise<OutputOpportunity> {
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user)
      throw new HttpError(
        "El usuario con el cual se intenta cambiar el estado de la oportunidad no existe en las réplicas."
      );

    const opportunity = await this.opportunityRepository
      .find({ id: idOpportunity })
      .then((opps) => opps[0]);
    if (!opportunity) throw new HttpError("La oportunidad no existe.", 404);

    const fromStage = opportunity.stage;
    opportunity.stage = input.toStage;
    const updatedOpportunity = await this.opportunityRepository.update(
      idOpportunity,
      opportunity
    );

    const stageChange = new OpportunityStageChange(
      null,
      idUser,
      idOpportunity,
      fromStage,
      input.toStage,
      input.description,
      new Date()
    );
    await this.stageChangeRepository.create(stageChange);

    await AuditPublisher.logOpportunityStageChanged(
      idUser,
      idOpportunity,
      fromStage,
      input.toStage,
      user.email
    );

    if (!updatedOpportunity) {
      throw new HttpError("Error al actualizar la oportunidad.", 500);
    }

    let teamName: string | null = null;
    if (updatedOpportunity.idTeam) {
      const team = await this.teamReplicaRepository.findById(updatedOpportunity.idTeam);
      teamName = team ? team.name : null;
    }

    // Obtener accountName antes de publicar
    let accountName: string | undefined = undefined;
    // TODO: Si tienes IAccountReplicaRepository, obtener el nombre de la cuenta aquí

    // Publicar evento SNS si la oportunidad cambió a un estado final
    if (input.toStage === "Venta" || input.toStage === "No Venta") {
      const now = new Date();
      
      // Obtener usuarios del equipo desde las réplicas locales
      let teamUsers: Array<{id: string; email: string; role: "admin" | "member"}> = [];
      if (updatedOpportunity.idTeam) {
        try {
          const userReplicas = await this.userReplicaRepository.findByTeam(updatedOpportunity.idTeam);
          teamUsers = userReplicas.map(user => ({
            id: user.id,
            email: user.email,
            role: user.role
          }));
          console.log(`Usuarios obtenidos del equipo ${updatedOpportunity.idTeam} desde réplicas: ${teamUsers.length}`);
        } catch (error: any) {
          console.error(`Error obteniendo usuarios del equipo ${updatedOpportunity.idTeam}:`, error.message);
          // Continuar sin usuarios, el mensaje se publicará pero sin notificaciones
        }
      }
      
      await NotificationPublisher.publishOpportunityFinalStage({
        opportunityId: idOpportunity,
        newStage: input.toStage,
        description: updatedOpportunity.description,
        estimatedValue: updatedOpportunity.estimatedValue,
        expectedCloseDate: updatedOpportunity.expectedCloseDate.toISOString(),
        updatedAt: (updatedOpportunity.updatedAt || now).toISOString(),
        accountName,
        teamId: updatedOpportunity.idTeam ?? null,
        teamName: teamName ?? undefined,
        teamUsers,
        timestamp: now.toISOString(),
      });
    }

    return {
      id: updatedOpportunity.id!,
      idUser: updatedOpportunity.idUser,
      idEnterprise: updatedOpportunity.idEnterprise,
      idTeam: updatedOpportunity.idTeam ?? null,
      idAccount: updatedOpportunity.idAccount,
      description: updatedOpportunity.description,
      stage: updatedOpportunity.stage,
      estimatedValue: updatedOpportunity.estimatedValue,
      expectedCloseDate: updatedOpportunity.expectedCloseDate,
      updatedAt: updatedOpportunity.updatedAt,
      teamName,
    };
  }
}


