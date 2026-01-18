import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { config } from "../config/env";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

interface RegisterBody {
  email: string;
  username: string;
  password: string;
}

interface LoginBody {
  username: string;
  password: string;
}

router.post("/register", async (req: Request<object, object, RegisterBody>, res: Response) => {
  try {
    const { email, username, password } = req.body;

    const userRepository = AppDataSource.getRepository(User);

    const existingUser = await userRepository.findOne({
      where: [{ email }, { username }],
    });

    if (existingUser) {
      res.status(400).json({ detail: "Email or username already registered" });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = userRepository.create({
      email,
      username,
      hashedPassword,
    });

    await userRepository.save(user);

    res.status(201).json({
      id: user.id,
      email: user.email,
      username: user.username,
      created_at: user.createdAt,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/login", async (req: Request<object, object, LoginBody>, res: Response) => {
  try {
    const { username, password } = req.body;

    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({ where: { email: username } });

    if (!user) {
      res.status(401).json({ detail: "Incorrect email or password" });
      return;
    }

    const isValidPassword = await bcrypt.compare(password, user.hashedPassword);

    if (!isValidPassword) {
      res.status(401).json({ detail: "Incorrect email or password" });
      return;
    }

    const token = jwt.sign({ sub: String(user.id) }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as string,
    } as jwt.SignOptions);

    res.json({
      access_token: token,
      token_type: "bearer",
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.get("/me", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    res.json({
      id: user.id,
      email: user.email,
      username: user.username,
      created_at: user.createdAt,
    });
  } catch (error) {
    console.error("Get me error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
