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
import { Issue } from "./Issue";

@Entity("projects")
export class Project {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "varchar", length: 50, unique: true })
  key!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({ name: "owner_id" })
  ownerId!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", nullable: true })
  updatedAt!: Date | null;

  @ManyToOne(() => User, (user) => user.projects)
  @JoinColumn({ name: "owner_id" })
  owner!: User;

  @OneToMany(() => Issue, (issue) => issue.project, { cascade: true })
  issues!: Issue[];
}
