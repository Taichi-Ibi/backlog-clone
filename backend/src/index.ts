import "reflect-metadata";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AppDataSource } from "./config/database";
import { config } from "./config/env";
import authRoutes from "./routes/auth";
import projectRoutes from "./routes/projects";
import issueRoutes from "./routes/issues";
import commentRoutes from "./routes/comments";
import userRoutes from "./routes/users";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api", issueRoutes);
app.use("/api", commentRoutes);
app.use("/api/users", userRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Backlog Clone API", version: "1.0.0" });
});

app.get("/health", (_req, res) => {
  res.json({ status: "healthy" });
});

const startServer = async () => {
  try {
    await AppDataSource.initialize();
    console.log("Database connection established");

    app.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
};

startServer();
