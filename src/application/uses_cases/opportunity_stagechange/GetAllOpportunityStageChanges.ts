import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityStageChangeRepository } from "../../../core/interfaces/IOpportunityStageChangeRepository";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { OutputOpportunityStageChange } from "../../../core/dtos/OpportunityStageChangeDTO";

@injectable()
export class GetAllOpportunityStageChanges {
  constructor(
    @inject(TYPES.IOpportunityStageChangeRepository)
    private stageChangeRepository: IOpportunityStageChangeRepository,
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository
  ) {}

  async execute(
    idUser: string,
    idOpportunity: string
  ): Promise<OutputOpportunityStageChange[]> {
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user)
      throw new HttpError(
        "El usuario con el cual se intenta acceder a los estados de la oportunidad no existe en las réplicas."
      );

    const opportunity = await this.opportunityRepository
      .find({ id: idOpportunity })
      .then((opps) => opps[0]);
    if (!opportunity) throw new HttpError("La oportunidad no existe.", 404);

    const stageChanges = await this.stageChangeRepository.find({ idOpportunity });

    const enriched = await Promise.all(
      stageChanges.map(async (change) => {
        const changeUser = await this.userReplicaRepository.findById(change.idUser);
        return {
          id: change.id!,
          idUser: change.idUser,
          idOpportunity: change.idOpportunity,
          userName: changeUser?.email ?? "Usuario desconocido",
          previousStage: change.fromStage ?? "",
          newStage: change.toStage,
          changeDate: change.changeDate,
          description: change.description,
        };
      })
    );

    return enriched;
  }
}


