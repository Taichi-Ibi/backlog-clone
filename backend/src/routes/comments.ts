import { Router, Response } from "express";
import { AppDataSource } from "../config/database";
import { Comment } from "../entities/Comment";
import { Issue } from "../entities/Issue";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

interface CommentCreateBody {
  content: string;
}

const formatCommentResponse = (comment: Comment) => ({
  id: comment.id,
  content: comment.content,
  issue_id: comment.issueId,
  author_id: comment.authorId,
  author: {
    id: comment.author.id,
    email: comment.author.email,
    username: comment.author.username,
    created_at: comment.author.createdAt,
  },
  created_at: comment.createdAt,
  updated_at: comment.updatedAt,
});

router.get(
  "/issues/:issueId/comments",
  authenticateToken,
  async (req: AuthRequest, res: Response) => {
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

      const commentRepository = AppDataSource.getRepository(Comment);
      const comments = await commentRepository.find({
        where: { issueId },
        relations: ["author"],
        order: { createdAt: "ASC" },
      });

      res.json(comments.map(formatCommentResponse));
    } catch (error) {
      console.error("List comments error:", error);
      res.status(500).json({ detail: "Internal server error" });
    }
  }
);

router.post(
  "/issues/:issueId/comments",
  authenticateToken,
  async (req: AuthRequest, res: Response) => {
    try {
      const issueId = parseInt(req.params.issueId as string);
      const currentUser = req.user!;
      const { content } = req.body as CommentCreateBody;

      const issueRepository = AppDataSource.getRepository(Issue);
      const issue = await issueRepository.findOne({
        where: { id: issueId },
      });

      if (!issue) {
        res.status(404).json({ detail: "Issue not found" });
        return;
      }

      const commentRepository = AppDataSource.getRepository(Comment);
      const comment = commentRepository.create({
        content,
        issueId,
        authorId: currentUser.id,
      });

      await commentRepository.save(comment);

      const savedComment = await commentRepository.findOne({
        where: { id: comment.id },
        relations: ["author"],
      });

      res.status(201).json(formatCommentResponse(savedComment!));
    } catch (error) {
      console.error("Create comment error:", error);
      res.status(500).json({ detail: "Internal server error" });
    }
  }
);

router.delete(
  "/comments/:commentId",
  authenticateToken,
  async (req: AuthRequest, res: Response) => {
    try {
      const commentId = parseInt(req.params.commentId as string);
      const currentUser = req.user!;

      const commentRepository = AppDataSource.getRepository(Comment);
      const comment = await commentRepository.findOne({
        where: { id: commentId },
      });

      if (!comment) {
        res.status(404).json({ detail: "Comment not found" });
        return;
      }

      if (comment.authorId !== currentUser.id) {
        res.status(403).json({ detail: "Not authorized to delete this comment" });
        return;
      }

      await commentRepository.remove(comment);

      res.status(204).send();
    } catch (error) {
      console.error("Delete comment error:", error);
      res.status(500).json({ detail: "Internal server error" });
    }
  }
);

export default router;
