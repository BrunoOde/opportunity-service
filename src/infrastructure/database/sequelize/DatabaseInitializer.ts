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
import axios from "axios";
import container from "../../../config/injector/inversify.config";
import TYPES from "../../../config/injector/types";
import { IEnterpriseReplicaRepository } from "../../../core/interfaces/IEnterpriseReplicaRepository";
import { ITeamReplicaRepository } from "../../../core/interfaces/ITeamReplicaRepository";
import { IUserReplicaRepository } from "../../../core/interfaces/IUserReplicaRepository";
import { EnterpriseReplica } from "../../../core/entities/EnterpriseReplica";
import { TeamReplica } from "../../../core/entities/TeamReplica";
import { signToken } from "../../security/jwt";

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

      // NOTA: El polling se inicia en el worker separado, no aquí
      // ReplicaSyncService.startPolling();

      // Bootstrap: Sincronizar Enterprises y Teams existentes después de un delay
      setTimeout(() => {
        this.bootstrapReplicas().catch((error) => {
          console.error("Error en bootstrap de réplicas:", error);
        });
      }, 10000); // Esperar 10 segundos para que el servicio esté completamente iniciado
    } catch (error) {
      console.error("Error al inicializar la base de datos:", error);
      throw error;
    }
  }

  private static async bootstrapReplicas(): Promise<void> {
    try {
      console.log("Iniciando bootstrap de réplicas (Enterprises y Teams)...");

      // Obtener un usuario admin de las réplicas para generar un JWT válido
      const userReplicaRepository = container.get<IUserReplicaRepository>(
        TYPES.IUserReplicaRepository
      );
      
      // Buscar un usuario admin en las réplicas
      // Si no hay admin replicado aún, el bootstrap fallará pero las réplicas se sincronizarán vía SQS
      let adminToken: string | null = null;
      
      try {
        // Buscar cualquier usuario admin en las réplicas
        const allUsers = await userReplicaRepository.findAll();
        const adminUser = allUsers.find((u) => u.role === "admin");
        
        if (adminUser) {
          adminToken = signToken({ idUser: adminUser.id, role: "admin" });
          console.log(`Token admin generado para usuario ${adminUser.id}`);
        } else {
          console.warn(
            "No se encontró usuario admin en réplicas. El bootstrap puede fallar, pero las réplicas se sincronizarán vía SQS."
          );
        }
      } catch (tokenError: any) {
        console.warn("No se pudo generar token admin:", tokenError.message);
      }

      if (!adminToken) {
        console.warn(
          "No se pudo generar token admin. Saltando bootstrap - las réplicas se sincronizarán vía SQS."
        );
        return;
      }

      // Obtener todas las Enterprises desde user-service
      const enterprisesResponse = await axios.get(`${USER_SERVICE_URL}/enterprises`, {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      const enterprises = enterprisesResponse.data;
      console.log(`Encontradas ${enterprises.length} Enterprises para replicar`);

      const enterpriseRepository = container.get<IEnterpriseReplicaRepository>(
        TYPES.IEnterpriseReplicaRepository
      );
      const teamRepository = container.get<ITeamReplicaRepository>(TYPES.ITeamReplicaRepository);

      // Replicar cada Enterprise
      for (const enterprise of enterprises) {
        const existing = await enterpriseRepository.findById(enterprise.id);
        if (!existing) {
          const enterpriseReplica = new EnterpriseReplica(
            enterprise.id,
            enterprise.idUser,
            enterprise.name,
            enterprise.address,
            enterprise.web_site,
            enterprise.logo,
            new Date(),
            0
          );
          await enterpriseRepository.upsert(enterpriseReplica);
          console.log(`Enterprise replicada: ${enterprise.name} (${enterprise.id})`);
        }

        // Obtener todos los Teams de esta Enterprise usando el idUser de la Enterprise
        try {
          // Generar un token para el usuario de la Enterprise
          const enterpriseUserToken = signToken({
            idUser: enterprise.idUser,
            role: "admin", // Asumimos que el creador de la Enterprise es admin
          });

          const teamsResponse = await axios.get(
            `${USER_SERVICE_URL}/enterprises/${enterprise.id}/teams`,
            {
              headers: {
                Authorization: `Bearer ${enterpriseUserToken}`,
              },
            }
          );

          const teams = teamsResponse.data;
          console.log(
            `Encontrados ${teams.length} Teams para Enterprise ${enterprise.name}`
          );

          // Replicar cada Team
          for (const team of teams) {
            const existingTeam = await teamRepository.findById(team.id);
            if (!existingTeam) {
              const teamReplica = new TeamReplica(
                team.id,
                team.idEnterprise,
                team.idUser || "",
                team.name,
                team.description || "",
                new Date(),
                0
              );
              await teamRepository.upsert(teamReplica);
              console.log(`Team replicado: ${team.name} (${team.id})`);
            }
          }
        } catch (teamError: any) {
          console.error(
            `Error obteniendo Teams para Enterprise ${enterprise.id}:`,
            teamError.message
          );
        }
      }

      console.log("Bootstrap de réplicas completado");
    } catch (error: any) {
      console.error("Error en bootstrapReplicas:", error.message);
      throw error;
    }
  }
}


