// Worker para consumir mensajes de las colas SQS
import "reflect-metadata";
import dotenv from "dotenv";
import { DatabaseInitializer } from "./infrastructure/database/sequelize/DatabaseInitializer";
import { ReplicaSyncService } from "./infrastructure/replication/ReplicaSyncService";

dotenv.config();

async function startWorker() {
  try {
    console.log("=== Opportunity Service Worker ===");
    console.log("Inicializando base de datos...");
    
    // Inicializar base de datos (sin iniciar polling automáticamente)
    await DatabaseInitializer.initialize();
    
    console.log("Iniciando consumidor de colas SQS...");
    
    // Iniciar el polling de las colas
    ReplicaSyncService.startPolling();
    
    console.log("Worker iniciado correctamente");
    console.log("Escuchando mensajes de:");
    console.log("  - user-updates-opportunity-service");
    console.log("  - account-updates-opportunity-service");
    
    // Manejar señales de terminación
    process.on("SIGTERM", () => {
      console.log("SIGTERM recibido, deteniendo worker...");
      ReplicaSyncService.stopPolling();
      process.exit(0);
    });
    
    process.on("SIGINT", () => {
      console.log("SIGINT recibido, deteniendo worker...");
      ReplicaSyncService.stopPolling();
      process.exit(0);
    });
    
  } catch (error) {
    console.error("Error al iniciar el worker:", error);
    process.exit(1);
  }
}

startWorker();
