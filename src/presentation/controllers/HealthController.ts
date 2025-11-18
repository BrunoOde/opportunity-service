import { Request, Response } from "express";
import { AwsSqsService } from "../../infrastructure/queue/AwsSqsService";

export class HealthController {
  static async check(req: Request, res: Response) {
    const health: any = {
      status: "ok",
      service: "opportunity-service",
      timestamp: new Date().toISOString(),
      queues: {},
    };

    // Verificar estado de las queues SQS
    const queueNames = [
      "user-updates-opportunity-service",
      "account-updates-opportunity-service",
    ];

    for (const queueName of queueNames) {
      try {
        AwsSqsService.initialize();
        const queueStatus = await AwsSqsService.getQueueAttributes(queueName);
        health.queues[queueName] = queueStatus;

        if (queueStatus.status === "error") {
          health.status = "degraded";
        }
      } catch (error: any) {
        health.queues[queueName] = {
          status: "error",
          error: error.message || "Unknown error",
        };
        health.status = "degraded";
      }
    }

    const statusCode = health.status === "ok" ? 200 : 503;
    res.status(statusCode).json(health);
  }
}


