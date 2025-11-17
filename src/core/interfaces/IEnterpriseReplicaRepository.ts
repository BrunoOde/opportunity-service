import { EnterpriseReplica } from "../entities/EnterpriseReplica";

export interface IEnterpriseReplicaRepository {
  upsert(enterprise: EnterpriseReplica): Promise<EnterpriseReplica>;
  findById(id: string): Promise<EnterpriseReplica | null>;
}


