import type { MigrationInterface, QueryRunner } from 'typeorm';

const EDITION_YEAR = 2026;
const OPENING_CEREMONY_TYPE = 'OPENING_CEREMONY';
const OPENING_CEREMONY_NAME = 'Abertura da Festividade';
const OPENING_CEREMONY_DATE = '2026-12-04';
const CONSTRAINT_NAME = 'sub_event_type_check';

const PREVIOUS_TYPES = [
  'JOCEV_HANDBALL',
  'JOCEV_FUTSAL',
  'JOCEV_BEACH_VOLLEYBALL',
  'CULTURAL_FESTIVAL',
  'EMANCIPATION_RUN',
  'ECOPEDAL',
  'EMANCIPATION_PARTY',
];

function typeCheck(types: string[]): string {
  const quotedTypes = types.map((type) => `'${type}'`).join(', ');
  return `ALTER TABLE sub_event ADD CONSTRAINT ${CONSTRAINT_NAME} CHECK (type IN (${quotedTypes}))`;
}

export class AddOpeningCeremonySubEvent1794700000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE sub_event DROP CONSTRAINT ${CONSTRAINT_NAME}`);
    await queryRunner.query(typeCheck([...PREVIOUS_TYPES, OPENING_CEREMONY_TYPE]));
    await queryRunner.query(
      `INSERT INTO sub_event (edition_id, type, name, start_date, end_date)
       SELECT id, $2, $3, $4, $4 FROM edition WHERE year = $1`,
      [EDITION_YEAR, OPENING_CEREMONY_TYPE, OPENING_CEREMONY_NAME, OPENING_CEREMONY_DATE],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM sub_event WHERE type = $1`, [OPENING_CEREMONY_TYPE]);
    await queryRunner.query(`ALTER TABLE sub_event DROP CONSTRAINT ${CONSTRAINT_NAME}`);
    await queryRunner.query(typeCheck(PREVIOUS_TYPES));
  }
}
