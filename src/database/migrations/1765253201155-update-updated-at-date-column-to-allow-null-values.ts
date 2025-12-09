import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateUpdatedAtDateColumnToAllowNullValues1765253201155
  implements MigrationInterface
{
  name = 'UpdateUpdatedAtDateColumnToAllowNullValues1765253201155';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "customers" ALTER COLUMN "updated_at" DROP NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "customers" ALTER COLUMN "updated_at" SET NOT NULL`,
    );
  }
}
