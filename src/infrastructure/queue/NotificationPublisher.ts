/**
 * Notification Publisher - Publica eventos de oportunidades en estado final a SNS
 */
import { AwsSnsService } from "./AwsSnsService";

export class NotificationPublisher {
  private static readonly OPPORTUNITY_FINAL_STAGE_TOPIC =
    "opportunity-final-stage-topic";

  /**
   * Publica un evento cuando una oportunidad cambia a estado final (Venta o No Venta)
   */
  static async publishOpportunityFinalStage(
    opportunityId: string,
    newStage: "Venta" | "No Venta"
  ): Promise<void> {
    try {
      await AwsSnsService.publishMessage(
        this.OPPORTUNITY_FINAL_STAGE_TOPIC,
        {
          type: "opportunity.final-stage",
          payload: {
            opportunityId,
            newStage,
            timestamp: new Date().toISOString(),
          },
        }
      );
      console.log(
        `Evento de oportunidad en estado final publicado: ${opportunityId} -> ${newStage}`
      );
    } catch (error) {
      console.error(
        `Error publicando evento de oportunidad en estado final:`,
        error
      );
      // No lanzamos el error para no afectar el flujo principal
    }
  }
}

