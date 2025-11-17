import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../../infrastructure/security/jwt";

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Token requerido." });

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Formato de token inválido." });

    const decoded = verifyToken(token);
    (req as any).idUser = decoded.idUser;
    (req as any).role = decoded.role;
    next();
  } catch (err: any) {
    console.error(err);
    res.status(401).json({ message: "Error validando Token: " + err.message });
  }
};

export const authorize = (allowedRoles: Array<"admin" | "member"> = ["member", "admin"]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!(req as any).idUser)
      return res.status(401).json({ message: "Usuario no autenticado." });
    if (!allowedRoles.includes((req as any).role))
      return res.status(403).json({ message: "Permiso denegado." });
    next();
  };
};


