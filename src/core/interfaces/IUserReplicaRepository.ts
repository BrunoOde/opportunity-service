import { UserReplica } from "../entities/UserReplica";

export interface IUserReplicaRepository {
  upsert(user: UserReplica): Promise<UserReplica>;
  findById(id: string): Promise<UserReplica | null>;
}


