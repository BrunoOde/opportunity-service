import "./models/OpportunityModel";
import "./models/OpportunityAttachmentModel";
import "./models/OpportunityStageChangeModel";
import "./models/AccountReplicaModel";
import "./models/UserReplicaModel";
import "./models/EnterpriseReplicaModel";
import "./models/TeamReplicaModel";
import { setupAssociations } from "./models/Associations";
import { SequelizeConnection } from "./SequelizeConnection";
import { ReplicaSyncService } from "../../replication/ReplicaSyncService";

export class DatabaseInitializer {
  public static async initialize(): Promise<void> {
    try {
      await SequelizeConnection.testConnection();
      setupAssociations();
      const sequelize = SequelizeConnection.getInstance();
      await sequelize.sync({ alter: true });

      ReplicaSyncService.startPolling();
    } catch (error) {
      console.error("Error al inicializar la base de datos:", error);
      throw error;
    }
  }
}


