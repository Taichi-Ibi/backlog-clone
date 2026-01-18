import { Router, Response } from "express";
import { AppDataSource } from "../config/database";
import { Project } from "../entities/Project";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

interface ProjectCreateBody {
  name: string;
  key: string;
  description?: string;
}

interface ProjectUpdateBody {
  name?: string;
  description?: string;
}

router.get("/", authenticateToken, async (_req: AuthRequest, res: Response) => {
  try {
    const projectRepository = AppDataSource.getRepository(Project);
    const projects = await projectRepository.find({
      relations: ["owner"],
    });

    const response = projects.map((project) => ({
      id: project.id,
      name: project.name,
      key: project.key,
      description: project.description,
      owner_id: project.ownerId,
      owner: {
        id: project.owner.id,
        email: project.owner.email,
        username: project.owner.username,
        created_at: project.owner.createdAt,
      },
      created_at: project.createdAt,
      updated_at: project.updatedAt,
    }));

    res.json(response);
  } catch (error) {
    console.error("List projects error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.post("/", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { name, key, description } = req.body as ProjectCreateBody;
    const currentUser = req.user!;

    const projectRepository = AppDataSource.getRepository(Project);

    const existingProject = await projectRepository.findOne({
      where: { key: key.toUpperCase() },
    });

    if (existingProject) {
      res.status(400).json({ detail: "Project key already exists" });
      return;
    }

    const project = projectRepository.create({
      name,
      key: key.toUpperCase(),
      description: description || null,
      ownerId: currentUser.id,
    });

    await projectRepository.save(project);

    const savedProject = await projectRepository.findOne({
      where: { id: project.id },
      relations: ["owner"],
    });

    res.status(201).json({
      id: savedProject!.id,
      name: savedProject!.name,
      key: savedProject!.key,
      description: savedProject!.description,
      owner_id: savedProject!.ownerId,
      owner: {
        id: savedProject!.owner.id,
        email: savedProject!.owner.email,
        username: savedProject!.owner.username,
        created_at: savedProject!.owner.createdAt,
      },
      created_at: savedProject!.createdAt,
      updated_at: savedProject!.updatedAt,
    });
  } catch (error) {
    console.error("Create project error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.get("/:projectId", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const projectId = parseInt(req.params.projectId as string);

    const projectRepository = AppDataSource.getRepository(Project);
    const project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ["owner"],
    });

    if (!project) {
      res.status(404).json({ detail: "Project not found" });
      return;
    }

    res.json({
      id: project.id,
      name: project.name,
      key: project.key,
      description: project.description,
      owner_id: project.ownerId,
      owner: {
        id: project.owner.id,
        email: project.owner.email,
        username: project.owner.username,
        created_at: project.owner.createdAt,
      },
      created_at: project.createdAt,
      updated_at: project.updatedAt,
    });
  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/:projectId", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const projectId = parseInt(req.params.projectId as string);
    const { name, description } = req.body as ProjectUpdateBody;

    const projectRepository = AppDataSource.getRepository(Project);
    const project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ["owner"],
    });

    if (!project) {
      res.status(404).json({ detail: "Project not found" });
      return;
    }

    if (name !== undefined) {
      project.name = name;
    }
    if (description !== undefined) {
      project.description = description;
    }

    await projectRepository.save(project);

    res.json({
      id: project.id,
      name: project.name,
      key: project.key,
      description: project.description,
      owner_id: project.ownerId,
      owner: {
        id: project.owner.id,
        email: project.owner.email,
        username: project.owner.username,
        created_at: project.owner.createdAt,
      },
      created_at: project.createdAt,
      updated_at: project.updatedAt,
    });
  } catch (error) {
    console.error("Update project error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.delete("/:projectId", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const projectId = parseInt(req.params.projectId as string);

    const projectRepository = AppDataSource.getRepository(Project);
    const project = await projectRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      res.status(404).json({ detail: "Project not found" });
      return;
    }

    await projectRepository.remove(project);

    res.status(204).send();
  } catch (error) {
    console.error("Delete project error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
