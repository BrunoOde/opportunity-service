import { AwsSnsService } from "./AwsSnsService";

export class NotificationPublisher {

  private static readonly OPPORTUNITY_FINAL_STAGE_TOPIC = "opportunity-final-stage-topic";

  static async publishOpportunityFinalStage(opportunityId: string, newStage: "Venta" | "No Venta"): Promise<void> {
    try {
      // Publicar Evento en el Topic SNS (opportunity-final-stage-topic)
      await AwsSnsService.publishMessage(this.OPPORTUNITY_FINAL_STAGE_TOPIC, {
        type: "opportunity.final-stage",
        payload: {
          opportunityId,
          newStage,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error(`Error publicando evento de oportunidad en estado final:`, error);
    }
  }
}

