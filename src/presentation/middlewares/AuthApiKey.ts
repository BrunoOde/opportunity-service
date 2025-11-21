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

    // Si es un token de servicio, extraer idEnterprise del header si existe
    if (isServiceToken) {
      const enterpriseHeader = req.headers["x-enterprise-id"] as string;
      if (enterpriseHeader) {
        (req as any).idEnterprise = enterpriseHeader;
      }
      (req as any).authMethod = "service";
      return next();
    }

    // Si no es un token de servicio, obtener idEnterprise desde headers o réplicas
    let idEnterprise = req.headers["x-enterprise-id"] as string | undefined;
    
    // Si no viene en el header, intentar obtenerlo desde UserReplica
    if (!idEnterprise) {
      const userIdFromHeader = req.headers["x-user-id"] as string;
      if (userIdFromHeader) {
        const userReplicaRepo = container.get<IUserReplicaRepository>(TYPES.IUserReplicaRepository);
        const user = await userReplicaRepo.findById(userIdFromHeader);
        if (user?.idEnterprise) {
          (req as any).idUser = user.id;
          idEnterprise = user.idEnterprise;
        }
      }
    }

    if (!idEnterprise) {
      return res.status(401).json({
        message:
          "No se pudo determinar la empresa asociada a la API Key. Configure el API Gateway para propagar esta información.",
      });
    }

    (req as any).idEnterprise = idEnterprise;
    (req as any).authMethod = "apikey";
    next();
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Error validando API Key: " + err.message });
  }
};


