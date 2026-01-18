import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "./User";
import { Issue } from "./Issue";

@Entity("comments")
export class Comment {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  content!: string;

  @Column({ name: "issue_id" })
  issueId!: number;

  @Column({ name: "author_id" })
  authorId!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", nullable: true })
  updatedAt!: Date | null;

  @ManyToOne(() => Issue, (issue) => issue.comments, { onDelete: "CASCADE" })
  @JoinColumn({ name: "issue_id" })
  issue!: Issue;

  @ManyToOne(() => User, (user) => user.comments)
  @JoinColumn({ name: "author_id" })
  author!: User;
}
