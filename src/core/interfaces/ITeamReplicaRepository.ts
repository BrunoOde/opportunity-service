import { TeamReplica } from "../entities/TeamReplica";

export interface ITeamReplicaRepository {
  upsert(team: TeamReplica): Promise<TeamReplica>;
  findById(id: string): Promise<TeamReplica | null>;
  deleteById(id: string): Promise<void>;
}


