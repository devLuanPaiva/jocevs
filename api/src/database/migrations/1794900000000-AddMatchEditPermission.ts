import type { MigrationInterface, QueryRunner } from 'typeorm';

const MATCH_EDIT = 'match:edit';

const INSERT_PERMISSION = `INSERT INTO permission (code, description) VALUES ($1, $2)`;

const GRANT_TO_ADMIN = `
  INSERT INTO role_permissions (role_id, permission_code)
  SELECT role.id, $1 FROM role WHERE role.code = 'ADMIN'
`;

export class AddMatchEditPermission1794900000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(INSERT_PERMISSION, [MATCH_EDIT, 'Edit the data of existing matches']);
    await queryRunner.query(GRANT_TO_ADMIN, [MATCH_EDIT]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM role_permissions WHERE permission_code = $1`, [
      MATCH_EDIT,
    ]);
    await queryRunner.query(`DELETE FROM permission WHERE code = $1`, [MATCH_EDIT]);
  }
}
