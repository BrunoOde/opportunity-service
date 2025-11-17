import { injectable } from "inversify";
import { ITeamReplicaRepository } from "../../../../core/interfaces/ITeamReplicaRepository";
import { TeamReplica } from "../../../../core/entities/TeamReplica";
import { TeamReplicaModel } from "../models/TeamReplicaModel";

@injectable()
export class TeamReplicaRepository implements ITeamReplicaRepository {
  async upsert(team: TeamReplica): Promise<TeamReplica> {
    const existing = await TeamReplicaModel.findByPk(team.id);
    if (!existing) {
      const created = await TeamReplicaModel.create({
        id: team.id,
        idEnterprise: team.idEnterprise,
        idUser: team.idUser,
        name: team.name,
        description: team.description,
        version: team.version,
        updatedAt: team.updatedAt,
      });
      return this.toEntity(created);
    }

    await TeamReplicaModel.update(
      {
        idEnterprise: team.idEnterprise,
        idUser: team.idUser,
        name: team.name,
        description: team.description,
        version: team.version,
        updatedAt: team.updatedAt,
      },
      { where: { id: team.id } }
    );

    const updated = await TeamReplicaModel.findByPk(team.id);
    return this.toEntity(updated!);
  }

  async findById(id: string): Promise<TeamReplica | null> {
    const model = await TeamReplicaModel.findByPk(id);
    if (!model) return null;
    return this.toEntity(model);
  }

  async deleteById(id: string): Promise<void> {
    await TeamReplicaModel.destroy({ where: { id } });
  }

  private toEntity(model: TeamReplicaModel): TeamReplica {
    return new TeamReplica(
      model.id,
      model.idEnterprise,
      model.idUser,
      model.name,
      model.description,
      model.updatedAt,
      model.version
    );
  }
}


