import { MigrationInterface, QueryRunner } from 'typeorm'

export class UpdateEnum1762109214759 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TYPE public.notification_category_enum ADD VALUE 'GENERAL_UPDATE' AFTER 'CHANGE_STATUS';
        `)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Note: In PostgreSQL, you cannot remove enum values, so we'll just leave this empty
    // If you need to fully rollback, you would need to recreate the enum type
  }
}
