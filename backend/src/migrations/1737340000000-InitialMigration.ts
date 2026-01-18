import { MigrationInterface, QueryRunner, Table, TableForeignKey } from "typeorm";

export class InitialMigration1737340000000 implements MigrationInterface {
  name = "InitialMigration1737340000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "users",
        columns: [
          {
            name: "id",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "email",
            type: "varchar",
            length: "255",
            isUnique: true,
            isNullable: false,
          },
          {
            name: "username",
            type: "varchar",
            length: "255",
            isUnique: true,
            isNullable: false,
          },
          {
            name: "hashed_password",
            type: "varchar",
            length: "255",
            isNullable: false,
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updated_at",
            type: "timestamp",
            isNullable: true,
            onUpdate: "CURRENT_TIMESTAMP",
          },
        ],
        indices: [
          {
            name: "IDX_users_email",
            columnNames: ["email"],
          },
          {
            name: "IDX_users_username",
            columnNames: ["username"],
          },
        ],
      }),
      true
    );

    await queryRunner.createTable(
      new Table({
        name: "projects",
        columns: [
          {
            name: "id",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "name",
            type: "varchar",
            length: "255",
            isNullable: false,
          },
          {
            name: "key",
            type: "varchar",
            length: "50",
            isUnique: true,
            isNullable: false,
          },
          {
            name: "description",
            type: "text",
            isNullable: true,
          },
          {
            name: "owner_id",
            type: "int",
            isNullable: false,
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updated_at",
            type: "timestamp",
            isNullable: true,
            onUpdate: "CURRENT_TIMESTAMP",
          },
        ],
        indices: [
          {
            name: "IDX_projects_key",
            columnNames: ["key"],
          },
        ],
      }),
      true
    );

    await queryRunner.createForeignKey(
      "projects",
      new TableForeignKey({
        columnNames: ["owner_id"],
        referencedColumnNames: ["id"],
        referencedTableName: "users",
        onDelete: "CASCADE",
        name: "FK_projects_owner",
      })
    );

    await queryRunner.createTable(
      new Table({
        name: "issues",
        columns: [
          {
            name: "id",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "title",
            type: "varchar",
            length: "255",
            isNullable: false,
          },
          {
            name: "description",
            type: "text",
            isNullable: true,
          },
          {
            name: "status",
            type: "enum",
            enum: ["open", "in_progress", "resolved", "closed"],
            default: "'open'",
          },
          {
            name: "issue_type",
            type: "enum",
            enum: ["bug", "task", "feature", "request"],
            default: "'task'",
          },
          {
            name: "priority",
            type: "enum",
            enum: ["low", "medium", "high", "critical"],
            default: "'medium'",
          },
          {
            name: "project_id",
            type: "int",
            isNullable: false,
          },
          {
            name: "assignee_id",
            type: "int",
            isNullable: true,
          },
          {
            name: "creator_id",
            type: "int",
            isNullable: false,
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updated_at",
            type: "timestamp",
            isNullable: true,
            onUpdate: "CURRENT_TIMESTAMP",
          },
        ],
      }),
      true
    );

    await queryRunner.createForeignKey(
      "issues",
      new TableForeignKey({
        columnNames: ["project_id"],
        referencedColumnNames: ["id"],
        referencedTableName: "projects",
        onDelete: "CASCADE",
        name: "FK_issues_project",
      })
    );

    await queryRunner.createForeignKey(
      "issues",
      new TableForeignKey({
        columnNames: ["assignee_id"],
        referencedColumnNames: ["id"],
        referencedTableName: "users",
        onDelete: "SET NULL",
        name: "FK_issues_assignee",
      })
    );

    await queryRunner.createForeignKey(
      "issues",
      new TableForeignKey({
        columnNames: ["creator_id"],
        referencedColumnNames: ["id"],
        referencedTableName: "users",
        onDelete: "CASCADE",
        name: "FK_issues_creator",
      })
    );

    await queryRunner.createTable(
      new Table({
        name: "comments",
        columns: [
          {
            name: "id",
            type: "int",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "content",
            type: "text",
            isNullable: false,
          },
          {
            name: "issue_id",
            type: "int",
            isNullable: false,
          },
          {
            name: "author_id",
            type: "int",
            isNullable: false,
          },
          {
            name: "created_at",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updated_at",
            type: "timestamp",
            isNullable: true,
            onUpdate: "CURRENT_TIMESTAMP",
          },
        ],
      }),
      true
    );

    await queryRunner.createForeignKey(
      "comments",
      new TableForeignKey({
        columnNames: ["issue_id"],
        referencedColumnNames: ["id"],
        referencedTableName: "issues",
        onDelete: "CASCADE",
        name: "FK_comments_issue",
      })
    );

    await queryRunner.createForeignKey(
      "comments",
      new TableForeignKey({
        columnNames: ["author_id"],
        referencedColumnNames: ["id"],
        referencedTableName: "users",
        onDelete: "CASCADE",
        name: "FK_comments_author",
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey("comments", "FK_comments_author");
    await queryRunner.dropForeignKey("comments", "FK_comments_issue");
    await queryRunner.dropTable("comments");

    await queryRunner.dropForeignKey("issues", "FK_issues_creator");
    await queryRunner.dropForeignKey("issues", "FK_issues_assignee");
    await queryRunner.dropForeignKey("issues", "FK_issues_project");
    await queryRunner.dropTable("issues");

    await queryRunner.dropForeignKey("projects", "FK_projects_owner");
    await queryRunner.dropTable("projects");

    await queryRunner.dropTable("users");
  }
}
