import { Router, Response } from "express";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", authenticateToken, async (_req: AuthRequest, res: Response) => {
  try {
    const userRepository = AppDataSource.getRepository(User);
    const users = await userRepository.find();

    const response = users.map((user) => ({
      id: user.id,
      email: user.email,
      username: user.username,
      created_at: user.createdAt,
    }));

    res.json(response);
  } catch (error) {
    console.error("List users error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
