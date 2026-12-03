import type { MigrationInterface, QueryRunner } from 'typeorm';

const MATCH_RESET_SCORES = 'match:reset-scores';

const INSERT_PERMISSION = `INSERT INTO permission (code, description) VALUES ($1, $2)`;

const GRANT_TO_ADMIN = `
  INSERT INTO role_permissions (role_id, permission_code)
  SELECT role.id, $1 FROM role WHERE role.code = 'ADMIN'
`;

export class AddMatchResetScoresPermission1794500000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(INSERT_PERMISSION, [
      MATCH_RESET_SCORES,
      'Reset the scores of all matches',
    ]);
    await queryRunner.query(GRANT_TO_ADMIN, [MATCH_RESET_SCORES]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM role_permissions WHERE permission_code = $1`, [
      MATCH_RESET_SCORES,
    ]);
    await queryRunner.query(`DELETE FROM permission WHERE code = $1`, [MATCH_RESET_SCORES]);
  }
}
