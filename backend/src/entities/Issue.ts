import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { User } from "./User";
import { Project } from "./Project";
import { Comment } from "./Comment";

export enum IssueStatus {
  OPEN = "open",
  IN_PROGRESS = "in_progress",
  RESOLVED = "resolved",
  CLOSED = "closed",
}

export enum IssueType {
  BUG = "bug",
  TASK = "task",
  FEATURE = "feature",
  REQUEST = "request",
}

export enum IssuePriority {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

@Entity("issues")
export class Issue {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  title!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({
    type: "enum",
    enum: IssueStatus,
    default: IssueStatus.OPEN,
  })
  status!: IssueStatus;

  @Column({
    type: "enum",
    enum: IssueType,
    default: IssueType.TASK,
    name: "issue_type",
  })
  issueType!: IssueType;

  @Column({
    type: "enum",
    enum: IssuePriority,
    default: IssuePriority.MEDIUM,
  })
  priority!: IssuePriority;

  @Column({ name: "project_id" })
  projectId!: number;

  @Column({ name: "assignee_id", nullable: true })
  assigneeId!: number | null;

  @Column({ name: "creator_id" })
  creatorId!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", nullable: true })
  updatedAt!: Date | null;

  @ManyToOne(() => Project, (project) => project.issues, { onDelete: "CASCADE" })
  @JoinColumn({ name: "project_id" })
  project!: Project;

  @ManyToOne(() => User, (user) => user.assignedIssues, { nullable: true })
  @JoinColumn({ name: "assignee_id" })
  assignee!: User | null;

  @ManyToOne(() => User, (user) => user.createdIssues)
  @JoinColumn({ name: "creator_id" })
  creator!: User;

  @OneToMany(() => Comment, (comment) => comment.issue, { cascade: true })
  comments!: Comment[];
}
