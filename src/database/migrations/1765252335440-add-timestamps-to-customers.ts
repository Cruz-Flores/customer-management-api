import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTimestampsToCustomers1765252335440
  implements MigrationInterface
{
  name = 'AddTimestampsToCustomers1765252335440';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "customers" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "customers" ADD "deleted_at" TIMESTAMP`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "updated_at"`);
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "created_at"`);
  }
}
