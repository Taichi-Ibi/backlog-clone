import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { config } from "../config/env";

export interface AuthRequest extends Request {
  user?: User;
}

interface JwtPayload {
  sub: string;
  exp: number;
}

export const authenticateToken = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ detail: "Could not validate credentials" });
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret) as JwtPayload;
    const userId = parseInt(payload.sub);

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({ where: { id: userId } });

    if (!user) {
      res.status(401).json({ detail: "Could not validate credentials" });
      return;
    }

    req.user = user;
    next();
  } catch {
    res.status(401).json({ detail: "Could not validate credentials" });
  }
};
