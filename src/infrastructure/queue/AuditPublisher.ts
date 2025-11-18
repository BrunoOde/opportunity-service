/**
 * Audit Publisher - Publica eventos de auditoría en SNS Topic
 * Los eventos se envían al audit-service para registro inmutable
 */
import { AwsSnsService } from "./AwsSnsService";

export interface AuditEventPayload {
  userId: string;
  userEmail?: string;
  action: string;
  entity: string;
  entityId?: string;
  details: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  serviceSource: string;
  success?: boolean;
  errorMessage?: string;
}

export class AuditPublisher {
  private static readonly AUDIT_EVENTS_TOPIC = "audit-events-topic";

  /**
   * Publica un evento de auditoría en el topic SNS
   */
  static async publishAuditEvent(event: AuditEventPayload): Promise<void> {
    try {
      await AwsSnsService.publishMessage(this.AUDIT_EVENTS_TOPIC, {
        ...event,
        timestamp: new Date().toISOString(),
        success: event.success ?? true,
      });
    } catch (error) {
      console.error(`Error publicando evento de auditoría:`, error);
    }
  }

  static async logOpportunityCreated(userId: string, opportunity: any, userEmail?: string): Promise<void> {
    await this.publishAuditEvent({
      userId,
      userEmail,
      action: "CREATE_OPPORTUNITY",
      entity: "opportunity",
      entityId: opportunity.id,
      details: {
        title: opportunity.title,
        value: opportunity.value,
        idEnterprise: opportunity.idEnterprise,
        idAccount: opportunity.idAccount,
        stage: opportunity.stage,
      },
      serviceSource: "opportunity-service",
    });
  }

  static async logOpportunityUpdated(userId: string, opportunityId: string, changes: any, userEmail?: string): Promise<void> {
    await this.publishAuditEvent({
      userId,
      userEmail,
      action: "UPDATE_OPPORTUNITY",
      entity: "opportunity",
      entityId: opportunityId,
      details: changes,
      serviceSource: "opportunity-service",
    });
  }

  static async logOpportunityDeleted(userId: string, opportunityId: string, opportunityTitle: string, userEmail?: string): Promise<void> {
    await this.publishAuditEvent({
      userId,
      userEmail,
      action: "DELETE_OPPORTUNITY",
      entity: "opportunity",
      entityId: opportunityId,
      details: {
        opportunityTitle,
        deletedAt: new Date().toISOString(),
      },
      serviceSource: "opportunity-service",
    });
  }

  static async logOpportunityStageChanged(userId: string, opportunityId: string, oldStage: string, newStage: string, userEmail?: string): Promise<void> {
    await this.publishAuditEvent({
      userId,
      userEmail,
      action: "CHANGE_OPPORTUNITY_STAGE",
      entity: "opportunity",
      entityId: opportunityId,
      details: {
        oldStage,
        newStage,
        changedAt: new Date().toISOString(),
      },
      serviceSource: "opportunity-service",
    });
  }

  static async logAttachmentAdded(userId: string, opportunityId: string, attachmentId: string, fileName: string, userEmail?: string): Promise<void> {
    await this.publishAuditEvent({
      userId,
      userEmail,
      action: "ADD_ATTACHMENT",
      entity: "opportunity_attachment",
      entityId: attachmentId,
      details: {
        opportunityId,
        fileName,
        addedAt: new Date().toISOString(),
      },
      serviceSource: "opportunity-service",
    });
  }

  static async logAttachmentDeleted(userId: string, opportunityId: string, attachmentId: string, fileName: string, userEmail?: string): Promise<void> {
    await this.publishAuditEvent({
      userId,
      userEmail,
      action: "DELETE_ATTACHMENT",
      entity: "opportunity_attachment",
      entityId: attachmentId,
      details: {
        opportunityId,
        fileName,
        deletedAt: new Date().toISOString(),
      },
      serviceSource: "opportunity-service",
    });
  }
}
