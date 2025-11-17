import { Request, Response } from "express";
import TYPES from "../../config/injector/types";
import container from "../../config/injector/inversify.config";
import { CreateOpportunityStageChange } from "../../application/uses_cases/opportunity_stagechange/CreateOpportunityStageChange";
import { GetAllOpportunityStageChanges } from "../../application/uses_cases/opportunity_stagechange/GetAllOpportunityStageChanges";

export class OpportunityStageChangeController {
  static async create(req: Request, res: Response) {
    try {
      const useCase = container.get<CreateOpportunityStageChange>(
        TYPES.CreateOpportunityStageChange
      );
      const result = await useCase.execute(
        (req as any).idUser,
        req.params.idOpportunity,
        req.body
      );
      res.status(201).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async getAll(req: Request, res: Response) {
    try {
      const useCase = container.get<GetAllOpportunityStageChanges>(
        TYPES.GetAllOpportunityStageChanges
      );
      const result = await useCase.execute((req as any).idUser, req.params.idOpportunity);
      res.status(200).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }
}


