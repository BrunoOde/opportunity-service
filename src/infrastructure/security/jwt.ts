import jwt from "jsonwebtoken";

const SECRET_KEY = process.env.JWT_SECRET;

export function verifyToken(token: string): {
  idUser: string;
  role: "admin" | "member";
} {
  if (!SECRET_KEY) throw new Error("JWT_SECRET no está definido.");
  const decoded = jwt.verify(token, SECRET_KEY) as {
    idUser: string;
    role: "admin" | "member";
  };
  return { idUser: decoded.idUser, role: decoded.role };
}


