import type { MigrationInterface, QueryRunner } from 'typeorm';

const EDITION_YEAR = 2026;
const HANDBALL_TYPE = 'JOCEV_HANDBALL';
const CATEGORY_NAME = 'Adulto Feminino';

const CATEGORY_IDS = `
  SELECT category.id FROM category
  JOIN sub_event ON sub_event.id = category.sub_event_id
  JOIN edition ON edition.id = sub_event.edition_id
  WHERE edition.year = $1 AND sub_event.type = $2 AND category.name = $3
`;

const DELETE_STATEMENTS = [
  `DELETE FROM match WHERE category_id IN (${CATEGORY_IDS})`,
  `DELETE FROM team WHERE category_id IN (${CATEGORY_IDS})`,
  `DELETE FROM match_group WHERE category_id IN (${CATEGORY_IDS})`,
  `DELETE FROM category WHERE id IN (${CATEGORY_IDS})`,
];

const RESTORE_CATEGORY = `
  INSERT INTO category (sub_event_id, name, gender, age_range)
  SELECT sub_event.id, $3, 'FEMALE', 'Adulto' FROM sub_event
  JOIN edition ON edition.id = sub_event.edition_id
  WHERE edition.year = $1 AND sub_event.type = $2
`;

export class RemoveHandballAdultFemaleCategory1794600000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const statement of DELETE_STATEMENTS) {
      await queryRunner.query(statement, [EDITION_YEAR, HANDBALL_TYPE, CATEGORY_NAME]);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(RESTORE_CATEGORY, [EDITION_YEAR, HANDBALL_TYPE, CATEGORY_NAME]);
  }
}
