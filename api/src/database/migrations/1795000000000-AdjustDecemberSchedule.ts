import type { MigrationInterface, QueryRunner } from 'typeorm';

const EDITION_YEAR = 2026;
const CONSTRAINT_NAME = 'sub_event_type_check';
const HANDBALL_TYPE = 'JOCEV_HANDBALL';
const PREVIOUS_PARTY_TYPE = 'EMANCIPATION_PARTY';
const FESTEJA_TYPE = 'FESTEJA_VICOSA';
const EVANGELICAL_TYPE = 'EVANGELICAL_DAY';

const BASE_TYPES = [
  'JOCEV_HANDBALL',
  'JOCEV_FUTSAL',
  'JOCEV_BEACH_VOLLEYBALL',
  'CULTURAL_FESTIVAL',
  'EMANCIPATION_RUN',
  'ECOPEDAL',
  'OPENING_CEREMONY',
];

function typeCheck(types: string[]): string {
  const quotedTypes = types.map((type) => `'${type}'`).join(', ');
  return `ALTER TABLE sub_event ADD CONSTRAINT ${CONSTRAINT_NAME} CHECK (type IN (${quotedTypes}))`;
}

async function replaceTypeCheck(queryRunner: QueryRunner, types: string[]): Promise<void> {
  await queryRunner.query(`ALTER TABLE sub_event DROP CONSTRAINT ${CONSTRAINT_NAME}`);
  await queryRunner.query(typeCheck(types));
}

async function updateSubEvent(
  queryRunner: QueryRunner,
  values: { type: string; newType: string; name: string; startDate: string; endDate: string },
): Promise<void> {
  await queryRunner.query(
    `UPDATE sub_event SET type = $2, name = $3, start_date = $4, end_date = $5
     WHERE type = $1 AND edition_id IN (SELECT id FROM edition WHERE year = $6)`,
    [values.type, values.newType, values.name, values.startDate, values.endDate, EDITION_YEAR],
  );
}

async function updateHandballDates(queryRunner: QueryRunner, startDate: string): Promise<void> {
  await queryRunner.query(
    `UPDATE sub_event SET start_date = $2 WHERE type = $1
     AND edition_id IN (SELECT id FROM edition WHERE year = $3)`,
    [HANDBALL_TYPE, startDate, EDITION_YEAR],
  );
}

export class AdjustDecemberSchedule1795000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE sub_event DROP CONSTRAINT ${CONSTRAINT_NAME}`);
    await queryRunner.query(
      typeCheck([...BASE_TYPES, PREVIOUS_PARTY_TYPE, FESTEJA_TYPE, EVANGELICAL_TYPE]),
    );
    await updateHandballDates(queryRunner, '2026-12-05');
    await updateSubEvent(queryRunner, {
      type: PREVIOUS_PARTY_TYPE,
      newType: FESTEJA_TYPE,
      name: 'Festeja Viçosa',
      startDate: '2026-12-28',
      endDate: '2026-12-28',
    });
    await queryRunner.query(
      `INSERT INTO sub_event (edition_id, type, name, start_date, end_date)
       SELECT id, $2, 'Dia do Evangélico', '2026-12-27', '2026-12-27' FROM edition WHERE year = $1`,
      [EDITION_YEAR, EVANGELICAL_TYPE],
    );
    await replaceTypeCheck(queryRunner, [...BASE_TYPES, FESTEJA_TYPE, EVANGELICAL_TYPE]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE sub_event DROP CONSTRAINT ${CONSTRAINT_NAME}`);
    await queryRunner.query(
      typeCheck([...BASE_TYPES, PREVIOUS_PARTY_TYPE, FESTEJA_TYPE, EVANGELICAL_TYPE]),
    );
    await queryRunner.query(`DELETE FROM sub_event WHERE type = $1`, [EVANGELICAL_TYPE]);
    await updateSubEvent(queryRunner, {
      type: FESTEJA_TYPE,
      newType: PREVIOUS_PARTY_TYPE,
      name: 'Festa de Emancipação Política',
      startDate: '2026-12-27',
      endDate: '2026-12-28',
    });
    await updateHandballDates(queryRunner, '2026-12-04');
    await replaceTypeCheck(queryRunner, [...BASE_TYPES, PREVIOUS_PARTY_TYPE]);
  }
}
