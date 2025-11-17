import { Request, Response } from "express";
import TYPES from "../../config/injector/types";
import container from "../../config/injector/inversify.config";
import { CreateOpportunityAttachment } from "../../application/uses_cases/opportunity_attachment/CreateOpportunityAttachment";
import { GetOpportunityAttachmentsByOpportunity } from "../../application/uses_cases/opportunity_attachment/GetOpportunityAttachmentsByOpportunity";
import { DeleteOpportunityAttachment } from "../../application/uses_cases/opportunity_attachment/DeleteOpportunityAttachment";
import { GenerateUploadUrl } from "../../application/uses_cases/opportunity_attachment/GenerateUploadUrl";
import { GenerateDownloadUrl } from "../../application/uses_cases/opportunity_attachment/GenerateDownloadUrl";

export class OpportunityAttachmentController {
  static async create(req: Request, res: Response) {
    try {
      const useCase = container.get<CreateOpportunityAttachment>(TYPES.CreateOpportunityAttachment);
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

  static async getByOpportunity(req: Request, res: Response) {
    try {
      const useCase = container.get<GetOpportunityAttachmentsByOpportunity>(
        TYPES.GetOpportunityAttachmentsByOpportunity
      );
      const result = await useCase.execute((req as any).idUser, req.params.idOpportunity);
      res.status(200).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const useCase = container.get<DeleteOpportunityAttachment>(TYPES.DeleteOpportunityAttachment);
      await useCase.execute((req as any).idUser, req.params.idOpportunity, req.params.idAttachment);
      res.status(204).send();
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async generateUploadUrl(req: Request, res: Response) {
    try {
      const { filename } = req.body;
      if (!filename) {
        return res.status(400).json({ message: "El campo 'filename' es requerido." });
      }

      const useCase = container.get<GenerateUploadUrl>(TYPES.GenerateUploadUrl);
      const result = await useCase.execute(req.params.idOpportunity, filename);
      res.status(200).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }

  static async generateDownloadUrl(req: Request, res: Response) {
    try {
      const useCase = container.get<GenerateDownloadUrl>(TYPES.GenerateDownloadUrl);
      const result = await useCase.execute(req.params.idAttachment);
      res.status(200).json(result);
    } catch (err: any) {
      console.error(err);
      const status = typeof err.statusCode === "number" ? err.statusCode : 500;
      res.status(status).json({ message: err.message || "Internal server error" });
    }
  }
}


