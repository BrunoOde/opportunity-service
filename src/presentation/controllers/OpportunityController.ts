import { Request, Response } from "express";
import TYPES from "../../config/injector/types";
import container from "../../config/injector/inversify.config";
import { CreateOpportunity } from "../../application/uses_cases/opportunity/CreateOpportunity";
import { GetOpportunityById } from "../../application/uses_cases/opportunity/GetOpportunityById";
import { GetAllOpportunities } from "../../application/uses_cases/opportunity/GetAllOpportunities";
import { DeleteOpportunity } from "../../application/uses_cases/opportunity/DeleteOpportunity";
import { GetOpportunitiesByStageInDateRange } from "../../application/uses_cases/opportunity/GetOpportunitiesByStageInDateRange";
import { GetSalesCountByAccount } from "../../application/uses_cases/opportunity/GetSalesCountByAccount";

export class OpportunityController {
  static async create(req: Request, res: Response) {
    try {
      const useCase = container.get<CreateOpportunity>(TYPES.CreateOpportunity);
      const result = await useCase.execute((req as any).idUser, req.body);
      res.status(201).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async getAll(req: Request, res: Response) {
    try {
      const useCase = container.get<GetAllOpportunities>(TYPES.GetAllOpportunities);
      const result = await useCase.execute((req as any).idUser);
      res.status(200).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const useCase = container.get<GetOpportunityById>(TYPES.GetOpportunityById);
      const result = await useCase.execute((req as any).idUser, req.params.idOpportunity);
      res.status(200).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  /**
   * Endpoint interno para servicios que no requiere verificación de usuario
   * Usado por notification-service y otros servicios internos
   */
  static async getByIdInternal(req: Request, res: Response) {
    try {
      const useCase = container.get<GetOpportunityById>(TYPES.GetOpportunityById);
      // Usar un idUser temporal que será ignorado por el caso de uso interno
      // O mejor, crear un caso de uso específico para servicios internos
      const result = await useCase.executeInternal(req.params.idOpportunity);
      res.status(200).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const useCase = container.get<DeleteOpportunity>(TYPES.DeleteOpportunity);
      await useCase.execute((req as any).idUser, req.params.idOpportunity);
      res.status(204).send();
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async getByStageInDateRange(req: Request, res: Response) {
    try {
      let { stage, startDate, endDate } = req.query;
      
      // Si los params vienen como array, tomar el primer elemento
      if (Array.isArray(stage)) stage = stage[0];
      if (Array.isArray(startDate)) startDate = startDate[0];
      if (Array.isArray(endDate)) endDate = endDate[0];
      
      const useCase = container.get<GetOpportunitiesByStageInDateRange>(
        TYPES.GetOpportunitiesByStageInDateRange
      );
      const result = await useCase.execute(
        (req as any).idEnterprise,
        stage as string,
        startDate as string,
        endDate as string
      );
      res.status(200).json(result);
    } catch (err: any) {
      console.error('ERROR in OpportunityController.getByStageInDateRange:', err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async getSalesCountByAccount(req: Request, res: Response) {
    try {
      const useCase = container.get<GetSalesCountByAccount>(TYPES.GetSalesCountByAccount);
      const result = await useCase.execute((req as any).idEnterprise);
      res.status(200).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }
}


