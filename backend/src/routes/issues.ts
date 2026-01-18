import { Router, Response } from "express";
import { AppDataSource } from "../config/database";
import { Issue, IssueStatus, IssueType, IssuePriority } from "../entities/Issue";
import { Project } from "../entities/Project";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

interface IssueCreateBody {
  title: string;
  description?: string;
  status?: IssueStatus;
  issue_type?: IssueType;
  priority?: IssuePriority;
  assignee_id?: number;
}

interface IssueUpdateBody {
  title?: string;
  description?: string;
  status?: IssueStatus;
  issue_type?: IssueType;
  priority?: IssuePriority;
  assignee_id?: number;
}

const formatIssueResponse = (issue: Issue) => ({
  id: issue.id,
  title: issue.title,
  description: issue.description,
  status: issue.status,
  issue_type: issue.issueType,
  priority: issue.priority,
  project_id: issue.projectId,
  assignee_id: issue.assigneeId,
  assignee: issue.assignee
    ? {
        id: issue.assignee.id,
        email: issue.assignee.email,
        username: issue.assignee.username,
        created_at: issue.assignee.createdAt,
      }
    : null,
  creator_id: issue.creatorId,
  creator: {
    id: issue.creator.id,
    email: issue.creator.email,
    username: issue.creator.username,
    created_at: issue.creator.createdAt,
  },
  created_at: issue.createdAt,
  updated_at: issue.updatedAt,
});

router.get(
  "/projects/:projectId/issues",
  authenticateToken,
  async (req: AuthRequest, res: Response) => {
    try {
      const projectId = parseInt(req.params.projectId as string);
      const { status, issue_type, priority, assignee_id } = req.query;

      const projectRepository = AppDataSource.getRepository(Project);
      const project = await projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        res.status(404).json({ detail: "Project not found" });
        return;
      }

      const issueRepository = AppDataSource.getRepository(Issue);
      const queryBuilder = issueRepository
        .createQueryBuilder("issue")
        .leftJoinAndSelect("issue.assignee", "assignee")
        .leftJoinAndSelect("issue.creator", "creator")
        .where("issue.project_id = :projectId", { projectId });

      if (status) {
        queryBuilder.andWhere("issue.status = :status", { status });
      }
      if (issue_type) {
        queryBuilder.andWhere("issue.issue_type = :issueType", { issueType: issue_type });
      }
      if (priority) {
        queryBuilder.andWhere("issue.priority = :priority", { priority });
      }
      if (assignee_id) {
        queryBuilder.andWhere("issue.assignee_id = :assigneeId", {
          assigneeId: parseInt(assignee_id as string),
        });
      }

      const issues = await queryBuilder.getMany();

      res.json(issues.map(formatIssueResponse));
    } catch (error) {
      console.error("List issues error:", error);
      res.status(500).json({ detail: "Internal server error" });
    }
  }
);

router.post(
  "/projects/:projectId/issues",
  authenticateToken,
  async (req: AuthRequest, res: Response) => {
    try {
      const projectId = parseInt(req.params.projectId as string);
      const currentUser = req.user!;
      const {
        title,
        description,
        status = IssueStatus.OPEN,
        issue_type = IssueType.TASK,
        priority = IssuePriority.MEDIUM,
        assignee_id,
      } = req.body as IssueCreateBody;

      const projectRepository = AppDataSource.getRepository(Project);
      const project = await projectRepository.findOne({
        where: { id: projectId },
      });

      if (!project) {
        res.status(404).json({ detail: "Project not found" });
        return;
      }

      const issueRepository = AppDataSource.getRepository(Issue);
      const issue = issueRepository.create({
        title,
        description: description || null,
        status,
        issueType: issue_type,
        priority,
        projectId,
        assigneeId: assignee_id || null,
        creatorId: currentUser.id,
      });

      await issueRepository.save(issue);

      const savedIssue = await issueRepository.findOne({
        where: { id: issue.id },
        relations: ["assignee", "creator"],
      });

      res.status(201).json(formatIssueResponse(savedIssue!));
    } catch (error) {
      console.error("Create issue error:", error);
      res.status(500).json({ detail: "Internal server error" });
    }
  }
);

router.get("/issues/:issueId", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const issueId = parseInt(req.params.issueId as string);

    const issueRepository = AppDataSource.getRepository(Issue);
    const issue = await issueRepository.findOne({
      where: { id: issueId },
      relations: ["assignee", "creator"],
    });

    if (!issue) {
      res.status(404).json({ detail: "Issue not found" });
      return;
    }

    res.json(formatIssueResponse(issue));
  } catch (error) {
    console.error("Get issue error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.put("/issues/:issueId", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const issueId = parseInt(req.params.issueId as string);
    const { title, description, status, issue_type, priority, assignee_id } =
      req.body as IssueUpdateBody;

    const issueRepository = AppDataSource.getRepository(Issue);
    const issue = await issueRepository.findOne({
      where: { id: issueId },
      relations: ["assignee", "creator"],
    });

    if (!issue) {
      res.status(404).json({ detail: "Issue not found" });
      return;
    }

    if (title !== undefined) {
      issue.title = title;
    }
    if (description !== undefined) {
      issue.description = description;
    }
    if (status !== undefined) {
      issue.status = status;
    }
    if (issue_type !== undefined) {
      issue.issueType = issue_type;
    }
    if (priority !== undefined) {
      issue.priority = priority;
    }
    if (assignee_id !== undefined) {
      issue.assigneeId = assignee_id;
    }

    await issueRepository.save(issue);

    const updatedIssue = await issueRepository.findOne({
      where: { id: issueId },
      relations: ["assignee", "creator"],
    });

    res.json(formatIssueResponse(updatedIssue!));
  } catch (error) {
    console.error("Update issue error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

router.delete("/issues/:issueId", authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const issueId = parseInt(req.params.issueId as string);

    const issueRepository = AppDataSource.getRepository(Issue);
    const issue = await issueRepository.findOne({
      where: { id: issueId },
    });

    if (!issue) {
      res.status(404).json({ detail: "Issue not found" });
      return;
    }

    await issueRepository.remove(issue);

    res.status(204).send();
  } catch (error) {
    console.error("Delete issue error:", error);
    res.status(500).json({ detail: "Internal server error" });
  }
});

export default router;
