import type { MigrationInterface, QueryRunner } from 'typeorm';

const BACKUP_MANAGE = 'backup:manage';

const INSERT_PERMISSION = `INSERT INTO permission (code, description) VALUES ($1, $2)`;

const GRANT_TO_ADMIN = `
  INSERT INTO role_permissions (role_id, permission_code)
  SELECT role.id, $1 FROM role WHERE role.code = 'ADMIN'
`;

export class AddBackupManagePermission1795200000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(INSERT_PERMISSION, [
      BACKUP_MANAGE,
      'Generate the S3 backup of the data shown on the public site',
    ]);
    await queryRunner.query(GRANT_TO_ADMIN, [BACKUP_MANAGE]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM role_permissions WHERE permission_code = $1`, [
      BACKUP_MANAGE,
    ]);
    await queryRunner.query(`DELETE FROM permission WHERE code = $1`, [BACKUP_MANAGE]);
  }
}
