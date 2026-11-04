import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserAvatar1793802916967 implements MigrationInterface {
  name = "AddUserAvatar1793802916967";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD "avatar" character varying`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "avatar"`);
  }
}
