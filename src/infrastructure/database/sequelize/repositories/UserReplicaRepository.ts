import { injectable } from "inversify";
import { IUserReplicaRepository } from "../../../../core/interfaces/IUserReplicaRepository";
import { UserReplica } from "../../../../core/entities/UserReplica";
import { UserReplicaModel } from "../models/UserReplicaModel";

@injectable()
export class UserReplicaRepository implements IUserReplicaRepository {
  async upsert(user: UserReplica): Promise<UserReplica> {
    const existing = await UserReplicaModel.findByPk(user.id);
    if (!existing) {
      const created = await UserReplicaModel.create({
        id: user.id,
        idEnterprise: user.idEnterprise,
        idTeam: user.idTeam,
        email: user.email,
        role: user.role,
        version: user.version,
        updatedAt: user.updatedAt,
      });
      return this.toEntity(created);
    }

    await UserReplicaModel.update(
      {
        idEnterprise: user.idEnterprise,
        idTeam: user.idTeam,
        email: user.email,
        role: user.role,
        version: user.version,
        updatedAt: user.updatedAt,
      },
      { where: { id: user.id } }
    );

    const updated = await UserReplicaModel.findByPk(user.id);
    return this.toEntity(updated!);
  }

  async findById(id: string): Promise<UserReplica | null> {
    const model = await UserReplicaModel.findByPk(id);
    if (!model) return null;
    return this.toEntity(model);
  }

  async findAll(): Promise<UserReplica[]> {
    const models = await UserReplicaModel.findAll();
    return models.map((model: UserReplicaModel) => this.toEntity(model));
  }

  async findByTeam(idTeam: string): Promise<UserReplica[]> {
    const models = await UserReplicaModel.findAll({ where: { idTeam } });
    return models.map((model: UserReplicaModel) => this.toEntity(model));
  }

  private toEntity(model: UserReplicaModel): UserReplica {
    return new UserReplica(
      model.id,
      model.idEnterprise,
      model.idTeam,
      model.email,
      model.role,
      model.updatedAt,
      model.version
    );
  }
}


