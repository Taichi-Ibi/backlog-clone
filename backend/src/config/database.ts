import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { User } from "../entities/User";
import { Project } from "../entities/Project";
import { Issue } from "../entities/Issue";
import { Comment } from "../entities/Comment";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "mysql",
  host: process.env.MYSQL_HOST || "localhost",
  port: parseInt(process.env.MYSQL_PORT || "3306"),
  username: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "backlog",
  synchronize: false,
  logging: process.env.NODE_ENV === "development",
  entities: [User, Project, Issue, Comment],
  migrations: ["src/migrations/*.ts"],
  subscribers: [],
});
