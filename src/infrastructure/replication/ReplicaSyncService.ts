/**
 * Servicio para sincronizar réplicas desde las queues
 */
import { AwsSqsService } from "../queue/AwsSqsService";
import axios from "axios";
import container from "../../config/injector/inversify.config";
import TYPES from "../../config/injector/types";
import { IUserReplicaRepository } from "../../core/interfaces/IUserReplicaRepository";
import { IAccountReplicaRepository } from "../../core/interfaces/IAccountReplicaRepository";
import { IEnterpriseReplicaRepository } from "../../core/interfaces/IEnterpriseReplicaRepository";
import { ITeamReplicaRepository } from "../../core/interfaces/ITeamReplicaRepository";
import { IOpportunityRepository } from "../../core/interfaces/IOpportunityRepository";
import { UserReplica } from "../../core/entities/UserReplica";
import { AccountReplica } from "../../core/entities/AccountReplica";
import { EnterpriseReplica } from "../../core/entities/EnterpriseReplica";
import { TeamReplica } from "../../core/entities/TeamReplica";

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || "http://localhost:3001";
const ACCOUNT_SERVICE_URL = process.env.ACCOUNT_SERVICE_URL || "http://localhost:3002";
// Cada servicio tiene su propia cola SQS suscrita al topic SNS
const USER_UPDATES_QUEUE = "user-updates-opportunity-service";
const ACCOUNT_UPDATES_QUEUE = "account-updates-opportunity-service";

export class ReplicaSyncService {
  private static pollingInterval: NodeJS.Timeout | null = null;
  private static isPolling = false;

  /**
   * Inicia el polling de las queues para sincronizar réplicas
   */
  static startPolling() {
    if (this.isPolling) return;

    this.isPolling = true;
    const pollInterval = parseInt(process.env.QUEUE_POLL_INTERVAL || "5000");

    this.pollingInterval = setInterval(async () => {
      await this.processQueueMessages(USER_UPDATES_QUEUE);
      await this.processQueueMessages(ACCOUNT_UPDATES_QUEUE);
    }, pollInterval);

    console.log("ReplicaSyncService: Polling iniciado");
  }

  /**
   * Detiene el polling
   */
  static stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
      this.isPolling = false;
      console.log("ReplicaSyncService: Polling detenido");
    }
  }

  /**
   * Procesa mensajes de una queue
   */
  private static async processQueueMessages(queueName: string) {
    try {
      const messages = await AwsSqsService.receiveMessages(queueName, 10);

      for (const message of messages) {
        try {
          await this.processMessage(queueName, message);
          await AwsSqsService.deleteMessage(queueName, message.id);
        } catch (error) {
          console.error(`Error procesando mensaje ${message.id}:`, error);
        }
      }
    } catch (error) {
      console.error(`Error en processQueueMessages para ${queueName}:`, error);
    }
  }

  /**
   * Procesa un mensaje individual
   */
  private static async processMessage(queueName: string, message: any) {
    const { type, payload, version, updatedAt } = message;

    if (queueName === USER_UPDATES_QUEUE) {
      if (type === "user" || type === "enterprise" || type === "team") {
        let needsFetch = false;
        if (type === "user") {
          // Para user, solo verificar email
          needsFetch = !payload.email && !payload.deleted;
        } else {
          // Para enterprise y team, verificar name y description
          needsFetch =
            !payload.email && !payload.name && !payload.description && !payload.deleted;
        }
        if (needsFetch) {
          const entity = await this.fetchEntityFromService(
            USER_SERVICE_URL,
            type,
            payload.id,
            { idEnterprise: payload.idEnterprise }
          );
          if (entity) {
            await this.updateReplica(type, { ...entity, version, updatedAt });
          }
        } else {
          await this.updateReplica(type, { ...payload, version, updatedAt });
        }
      }
    } else if (queueName === ACCOUNT_UPDATES_QUEUE) {
      // Actualización de Account o Contact
      if (type === "account" || type === "contact") {
        // Si está marcado como eliminado, procesar directamente sin fetch
        if (payload.deleted) {
          await this.updateReplica(type, { ...payload, version, updatedAt });
        } else if (!payload.name && !payload.email) {
          const entity = await this.fetchEntityFromService(
            ACCOUNT_SERVICE_URL,
            type,
            payload.id,
            { idAccount: payload.idAccount }
          );
          if (entity) {
            await this.updateReplica(type, { ...entity, version, updatedAt });
          }
        } else {
          await this.updateReplica(type, { ...payload, version, updatedAt });
        }
      }
    }
  }

  /**
   * Obtiene una entidad del servicio original
   */
  private static async fetchEntityFromService(
    serviceUrl: string,
    type: string,
    id: string,
    extra?: { idAccount?: string; idEnterprise?: string }
  ): Promise<any> {
    let endpoint: string;

    if (type === "user") {
      endpoint = `/users/${id}`;
    } else if (type === "enterprise") {
      endpoint = `/enterprises/${id}`;
    } else if (type === "account") {
      endpoint = `/accounts/${id}`;
    } else if (type === "contact" && extra?.idAccount) {
      endpoint = `/accounts/${extra.idAccount}/contacts/${id}`;
    } else if (type === "team" && extra?.idEnterprise) {
      endpoint = `/enterprises/${extra.idEnterprise}/teams/${id}`;
    } else {
      return null;
    }

    const response = await axios.get(`${serviceUrl}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${process.env.INTER_SERVICE_TOKEN || ""}`,
      },
    });
    return response.data;
  }

  /**
   * Actualiza la réplica en la base de datos local
   */
  private static async updateReplica(type: string, data: any) {
    const incomingVersion = Number(data.version ?? Date.now());
    const incomingUpdatedAt = data.updatedAt ? new Date(data.updatedAt) : new Date();

    if (type === "user") {
      const repository = container.get<IUserReplicaRepository>(TYPES.IUserReplicaRepository);
      const existing = await repository.findById(data.id);
      if (existing && existing.version >= incomingVersion) return;

      await repository.upsert(
        new UserReplica(
          data.id,
          data.idEnterprise ?? null,
          data.idTeam ?? null,
          data.email,
          data.role ?? "member",
          incomingUpdatedAt,
          incomingVersion
        )
      );
    } else if (type === "enterprise") {
      const repository = container.get<IEnterpriseReplicaRepository>(
        TYPES.IEnterpriseReplicaRepository
      );
      const existing = await repository.findById(data.id);
      if (existing && existing.version >= incomingVersion) return;

      await repository.upsert(
        new EnterpriseReplica(
          data.id,
          data.idUser,
          data.name,
          data.address,
          data.web_site ?? data.webSite,
          data.logo,
          incomingUpdatedAt,
          incomingVersion
        )
      );
    } else if (type === "account") {
      const repository = container.get<IAccountReplicaRepository>(TYPES.IAccountReplicaRepository);

      if (data.deleted) {
        // Elimina la réplica de la cuenta
        await repository.deleteById(data.id);
        
        // Elimina todas las oportunidades asociadas a esta cuenta
        const opportunityRepository = container.get<IOpportunityRepository>(TYPES.IOpportunityRepository);
        await opportunityRepository.deleteByAccountId(data.id);
        return;
      }

      const existing = await repository.findById(data.id);
      if (existing && existing.version >= incomingVersion) return;

      const isClient =
        typeof data.isClient === "string"
          ? data.isClient.toLowerCase() === "true"
          : Boolean(data.isClient);

      await repository.upsert(
        new AccountReplica(
          data.id,
          data.idUser,
          data.idEnterprise,
          data.name,
          data.industry,
          data.address,
          Number(data.quantityEmployees ?? 0),
          data.webSite ?? data.website ?? "",
          isClient,
          incomingUpdatedAt,
          incomingVersion
        )
      );
    } else if (type === "team") {
      const repository = container.get<ITeamReplicaRepository>(TYPES.ITeamReplicaRepository);

      if (data.deleted) {
        await repository.deleteById(data.id);
        return;
      }

      const existing = await repository.findById(data.id);
      if (existing && existing.version >= incomingVersion) return;

      await repository.upsert(
        new TeamReplica(
          data.id,
          data.idEnterprise,
          data.idUser ?? "",
          data.name,
          data.description,
          incomingUpdatedAt,
          incomingVersion
        )
      );
    }
  }
}

