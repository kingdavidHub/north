import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateUsers1793800512864 implements MigrationInterface {
  name = "CreateUsers1793800512864";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "users",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "uuid",
            default: "gen_random_uuid()",
          },
          { name: "clerkId", type: "character varying", isNullable: false },
          { name: "firstName", type: "character varying", isNullable: false },
          { name: "lastName", type: "character varying", isNullable: false },
          { name: "email", type: "character varying", isNullable: false },
          { name: "isActive", type: "boolean", isNullable: false, default: true },
          { name: "createdAt", type: "timestamp", isNullable: false, default: "now()" },
          { name: "updatedAt", type: "timestamp", isNullable: false, default: "now()" },
        ],
        uniques: [{ columnNames: ["clerkId"] }, { columnNames: ["email"] }],
      }),
      true,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable("users");
  }
}
