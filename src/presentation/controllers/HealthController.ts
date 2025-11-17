import { Request, Response } from "express";

export class HealthController {
  static async check(req: Request, res: Response) {
    res.status(200).json({ status: "ok", service: "opportunity-service" });
  }
}


