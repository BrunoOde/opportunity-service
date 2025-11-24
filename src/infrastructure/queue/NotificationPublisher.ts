import { AwsSnsService } from "./AwsSnsService";

export interface TeamUserInfo {
  id: string;
  email: string;
  role: "admin" | "member";
}

export interface OpportunityFinalStagePayload {
  opportunityId: string;
  newStage: "Venta" | "No Venta";
  description: string;
  estimatedValue: number;
  expectedCloseDate: string;
  updatedAt: string;
  accountName?: string;
  teamId: string | null;
  teamName?: string;
  teamUsers: TeamUserInfo[];
  timestamp: string;
}

export class NotificationPublisher {
private static readonly OPPORTUNITY_FINAL_STAGE_TOPIC = "opportunity-final-stage-topic";
  /**
   * Publica un evento cuando una oportunidad cambia a estado final (Venta o No Venta)
   * Incluye todos los datos necesarios para evitar llamadas HTTP en el worker
   */
  static async publishOpportunityFinalStage(
    payload: OpportunityFinalStagePayload
  ): Promise<void> {
    try {
      await AwsSnsService.publishMessage(
        this.OPPORTUNITY_FINAL_STAGE_TOPIC,
        {
          type: "opportunity.final-stage",
          payload,
        }
      );
      console.log(
        `Evento de oportunidad en estado final publicado: ${payload.opportunityId} -> ${payload.newStage}`
      );
    } catch (error) {
      console.error(`Error publicando evento de oportunidad en estado final:`, error);
    }
  }
}

