import { injectable } from "inversify";
import { IAccountReplicaRepository } from "../../../../core/interfaces/IAccountReplicaRepository";
import { AccountReplica } from "../../../../core/entities/AccountReplica";
import { AccountReplicaModel } from "../models/AccountReplicaModel";

@injectable()
export class AccountReplicaRepository implements IAccountReplicaRepository {
  async upsert(account: AccountReplica): Promise<AccountReplica> {
    const existing = await AccountReplicaModel.findByPk(account.id);
    if (!existing) {
      const created = await AccountReplicaModel.create({
        id: account.id,
        idUser: account.idUser,
        idEnterprise: account.idEnterprise,
        name: account.name,
        industry: account.industry,
        address: account.address,
        quantityEmployees: account.quantityEmployees,
        webSite: account.webSite,
        isClient: account.isClient,
        version: account.version,
        updatedAt: account.updatedAt,
      });
      return this.toEntity(created);
    }

    await AccountReplicaModel.update(
      {
        idUser: account.idUser,
        idEnterprise: account.idEnterprise,
        name: account.name,
        industry: account.industry,
        address: account.address,
        quantityEmployees: account.quantityEmployees,
        webSite: account.webSite,
        isClient: account.isClient,
        version: account.version,
        updatedAt: account.updatedAt,
      },
      { where: { id: account.id } }
    );

    const updated = await AccountReplicaModel.findByPk(account.id);
    return this.toEntity(updated!);
  }

  async findById(id: string): Promise<AccountReplica | null> {
    const model = await AccountReplicaModel.findByPk(id);
    if (!model) return null;
    return this.toEntity(model);
  }

  async findAllByEnterprise(idEnterprise: string): Promise<AccountReplica[]> {
    const models = await AccountReplicaModel.findAll({
      where: { idEnterprise },
    });
    return models.map((model: AccountReplicaModel) => this.toEntity(model));
  }

  async deleteById(id: string): Promise<void> {
    await AccountReplicaModel.destroy({ where: { id } });
  }

  private toEntity(model: AccountReplicaModel): AccountReplica {
    return new AccountReplica(
      model.id,
      model.idUser,
      model.idEnterprise,
      model.name,
      model.industry,
      model.address,
      model.quantityEmployees,
      model.webSite,
      model.isClient,
      model.updatedAt,
      model.version
    );
  }
}


