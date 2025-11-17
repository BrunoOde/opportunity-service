import { injectable } from "inversify";
import { IEnterpriseReplicaRepository } from "../../../../core/interfaces/IEnterpriseReplicaRepository";
import { EnterpriseReplica } from "../../../../core/entities/EnterpriseReplica";
import { EnterpriseReplicaModel } from "../models/EnterpriseReplicaModel";

@injectable()
export class EnterpriseReplicaRepository implements IEnterpriseReplicaRepository {
  async upsert(enterprise: EnterpriseReplica): Promise<EnterpriseReplica> {
    const existing = await EnterpriseReplicaModel.findByPk(enterprise.id);
    if (!existing) {
      const created = await EnterpriseReplicaModel.create({
        id: enterprise.id,
        idUser: enterprise.idUser,
        name: enterprise.name,
        address: enterprise.address,
        web_site: enterprise.web_site,
        logo: enterprise.logo,
        version: enterprise.version,
        updatedAt: enterprise.updatedAt,
      });
      return this.toEntity(created);
    }

    await EnterpriseReplicaModel.update(
      {
        idUser: enterprise.idUser,
        name: enterprise.name,
        address: enterprise.address,
        web_site: enterprise.web_site,
        logo: enterprise.logo,
        version: enterprise.version,
        updatedAt: enterprise.updatedAt,
      },
      { where: { id: enterprise.id } }
    );

    const updated = await EnterpriseReplicaModel.findByPk(enterprise.id);
    return this.toEntity(updated!);
  }

  async findById(id: string): Promise<EnterpriseReplica | null> {
    const model = await EnterpriseReplicaModel.findByPk(id);
    if (!model) return null;
    return this.toEntity(model);
  }

  private toEntity(model: EnterpriseReplicaModel): EnterpriseReplica {
    return new EnterpriseReplica(
      model.id,
      model.idUser,
      model.name,
      model.address,
      model.web_site,
      model.logo,
      model.updatedAt,
      model.version
    );
  }
}


