import { Sequelize } from "sequelize";
import { databaseConfig } from "../../../config/database/pool";

type SequelizeInstance = InstanceType<typeof Sequelize>;

export class SequelizeConnection {
  private static instance: SequelizeInstance;

  public static getInstance(): SequelizeInstance {
    if (!SequelizeConnection.instance) {
      SequelizeConnection.instance = new Sequelize(
        databaseConfig.database,
        databaseConfig.username,
        databaseConfig.password,
        {
          host: databaseConfig.host,
          port: databaseConfig.port,
          dialect: "mysql",
          logging: process.env.NODE_ENV === "development" ? console.log : false,
          pool: databaseConfig.pool,
        }
      );
    }
    return SequelizeConnection.instance;
  }

  public static async testConnection(): Promise<void> {
    const maxRetries = 10;
    const retryDelay = 3000; // 3 segundos

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await SequelizeConnection.getInstance().authenticate();
        console.log("Conexión a la base de datos establecida correctamente.");
        return;
      } catch (error: any) {
        if (attempt === maxRetries) {
          console.error(`No se pudo conectar a la base de datos después de ${maxRetries} intentos:`, error);
          throw error;
        }
        console.log(`Intento ${attempt}/${maxRetries} de conexión fallido. Reintentando en ${retryDelay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
      }
    }
  }

  public static async closeConnection(): Promise<void> {
    if (SequelizeConnection.instance) {
      await SequelizeConnection.instance.close();
    }
  }
}


