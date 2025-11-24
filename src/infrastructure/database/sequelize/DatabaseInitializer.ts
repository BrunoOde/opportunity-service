import "./models/OpportunityModel";
import "./models/OpportunityAttachmentModel";
import "./models/OpportunityStageChangeModel";
import "./models/AccountReplicaModel";
import "./models/UserReplicaModel";
import "./models/EnterpriseReplicaModel";
import "./models/TeamReplicaModel";
import { setupAssociations } from "./models/Associations";
import { SequelizeConnection } from "./SequelizeConnection";


const USER_SERVICE_URL = process.env.USER_SERVICE_URL || "http://localhost:3001";

export class DatabaseInitializer {
  public static async initialize(): Promise<void> {
    try {
      await SequelizeConnection.testConnection();
      setupAssociations();
      const sequelize = SequelizeConnection.getInstance();

      // Solo hacer sync si NO es una instancia replica (admin o worker)
      const skipSync = process.env.SKIP_DB_SYNC === "true";
      if (!skipSync) {
        await sequelize.sync({ alter: true });
      } else {
        console.log("Saltando sincronización de base de datos (instancia réplica)");
      }

    } catch (error) {
      console.error("Error al inicializar la base de datos:", error);
      throw error;
    }
  }
}
