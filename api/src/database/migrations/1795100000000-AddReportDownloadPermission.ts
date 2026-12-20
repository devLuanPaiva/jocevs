import type { MigrationInterface, QueryRunner } from 'typeorm';

const REPORT_DOWNLOAD = 'report:download';

const INSERT_PERMISSION = `INSERT INTO permission (code, description) VALUES ($1, $2)`;

const GRANT_TO_ADMIN_AND_MANAGER = `
  INSERT INTO role_permissions (role_id, permission_code)
  SELECT role.id, $1 FROM role WHERE role.code IN ('ADMIN', 'MANAGER')
`;

export class AddReportDownloadPermission1795100000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(INSERT_PERMISSION, [
      REPORT_DOWNLOAD,
      'Download PDF reports of the match table and group standings',
    ]);
    await queryRunner.query(GRANT_TO_ADMIN_AND_MANAGER, [REPORT_DOWNLOAD]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM role_permissions WHERE permission_code = $1`, [
      REPORT_DOWNLOAD,
    ]);
    await queryRunner.query(`DELETE FROM permission WHERE code = $1`, [REPORT_DOWNLOAD]);
  }
}
