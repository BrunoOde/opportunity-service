import { AccountReplica } from "../entities/AccountReplica";

export interface IAccountReplicaRepository {
  upsert(account: AccountReplica): Promise<AccountReplica>;
  findById(id: string): Promise<AccountReplica | null>;
  findAllByEnterprise(idEnterprise: string): Promise<AccountReplica[]>;
  deleteById(id: string): Promise<void>;
}


