import { Request, Response, NextFunction } from "express";
import container from "../../config/injector/inversify.config";
import TYPES from "../../config/injector/types";
import { IUserReplicaRepository } from "../../core/interfaces/IUserReplicaRepository";

export const authenticateApiKey = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const apiKeyHeader = req.headers["x-api-key"] as string;
    if (!apiKeyHeader) return res.status(401).json({ message: "API Key requerida." });

    // Verificar si es un token de servicio interno (para endpoints internos)
    const serviceToken = process.env.INTER_SERVICE_TOKEN || "servicetoken";
    const isServiceToken = apiKeyHeader === serviceToken;

    // Si es un token de servicio interno, no requerir idEnterprise
    if (!isServiceToken) {
      if (!(req as any).idUser || !(req as any).idEnterprise) {
        const userIdFromHeader = req.headers["x-user-id"] as string;
        if (userIdFromHeader) {
          const userReplicaRepo = container.get<IUserReplicaRepository>(TYPES.IUserReplicaRepository);
          const user = await userReplicaRepo.findById(userIdFromHeader);
          if (user) {
            (req as any).idUser = user.id;
            (req as any).idEnterprise = user.idEnterprise;
          }
        }
      }

      if (!(req as any).idEnterprise) {
        const enterpriseHeader = req.headers["x-enterprise-id"] as string;
        if (enterpriseHeader) {
          (req as any).idEnterprise = enterpriseHeader;
        }
      }

      if (!(req as any).idEnterprise) {
        return res.status(401).json({
          message:
            "No se pudo determinar la empresa asociada a la API Key. Configure el API Gateway para propagar esta información.",
        });
      }
    }

    (req as any).authMethod = isServiceToken ? "service" : "apikey";
    next();
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Error validando API Key: " + err.message });
  }
};


