import type { MigrationInterface, QueryRunner } from 'typeorm';

const OPENING_CEREMONY_TYPE = 'OPENING_CEREMONY';
const PREVIOUS_NAME = 'Abertura da Festividade';
const CURRENT_NAME = 'Abertura Oficial';

const RENAME = `UPDATE sub_event SET name = $3 WHERE type = $1 AND name = $2`;

export class RenameOpeningCeremonySubEvent1794800000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(RENAME, [OPENING_CEREMONY_TYPE, PREVIOUS_NAME, CURRENT_NAME]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(RENAME, [OPENING_CEREMONY_TYPE, CURRENT_NAME, PREVIOUS_NAME]);
  }
}
