import { inject, injectable } from "inversify";
import TYPES from "../../../config/injector/types";
import { IOpportunityRepository } from "../../../core/interfaces/IOpportunityRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { AuditPublisher } from "../../../infrastructure/queue/AuditPublisher";

@injectable()
export class DeleteOpportunity {
  constructor(
    @inject(TYPES.IOpportunityRepository)
    private opportunityRepository: IOpportunityRepository,
    @inject(TYPES.IUserReplicaRepository)
    private userReplicaRepository: IUserReplicaRepository
  ) {}

  async execute(idUser: string, idOpportunity: string): Promise<boolean> {
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user)
      throw new HttpError(
        "El usuario con el cual se intenta eliminar la oportunidad no existe en las réplicas."
      );
    if (!user.idEnterprise)
      throw new HttpError("El usuario no está asociado a una empresa.", 400);

    const opportunity = await this.opportunityRepository
      .find({ idUser, id: idOpportunity, idEnterprise: user.idEnterprise })
      .then((opps) => opps[0]);

    if (!opportunity) throw new HttpError("La oportunidad no existe.", 404);

    const deleted = await this.opportunityRepository.delete(idOpportunity);

    if (deleted) {
      await AuditPublisher.logOpportunityDeleted(
        idUser,
        idOpportunity,
        opportunity.description,
        user.email
      );
    }

    return deleted;
  }
}


