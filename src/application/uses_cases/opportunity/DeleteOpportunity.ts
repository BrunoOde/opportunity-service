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
    // Check if <user> exists.
    const user = await this.userReplicaRepository.findById(idUser);
    if (!user) throw new HttpError('El usuario con el cual se intenta eliminar la oportunidad no existe en las réplicas.', 404);

    // Validate that user has an enterprise.
    if (!user.idEnterprise) throw new HttpError("El usuario no está asociado a una empresa.", 400);

    // Check if <opportunity> exists and belongs to the same enterprise.
    const opportunity = await this.opportunityRepository
      .find({ idEnterprise: user.idEnterprise, id: idOpportunity })
      .then((opps) => opps[0]);

    if (!opportunity) throw new HttpError("La oportunidad no existe o no pertenece a tu empresa.", 404);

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


