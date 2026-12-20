import type { CategoryResponseDto } from '../../category/dto/category-response.dto';
import type { SubEventResponseDto } from '../../sub-event/dto/sub-event-response.dto';
import { SubEventType } from '../../sub-event/enums/sub-event-type.enum';
import { mapCategoryIds, mapSubEventIds, pickEditionId, translateId } from './restore-ids.rule';

const backupSubEvents = [
  { id: 'old-futsal', type: SubEventType.JOCEV_FUTSAL },
  { id: 'old-handball', type: SubEventType.JOCEV_HANDBALL },
] as SubEventResponseDto[];

const backupCategories = [
  { id: 'old-sub-13', subEventId: 'old-futsal', name: 'Sub-13' },
  { id: 'old-cadete', subEventId: 'old-handball', name: 'Cadete' },
] as CategoryResponseDto[];

describe('mapSubEventIds', () => {
  it('points each sub-event to the one the migrations created with the same type', () => {
    const ids = mapSubEventIds(backupSubEvents, [
      { id: 'new-futsal', type: SubEventType.JOCEV_FUTSAL },
    ]);

    expect(translateId(ids, 'old-futsal')).toBe('new-futsal');
    expect(translateId(ids, 'old-handball')).toBe('old-handball');
  });
});

describe('mapCategoryIds', () => {
  it('points each category to the existing one of the same sub-event and name', () => {
    const subEventIds = mapSubEventIds(backupSubEvents, [
      { id: 'new-futsal', type: SubEventType.JOCEV_FUTSAL },
      { id: 'new-handball', type: SubEventType.JOCEV_HANDBALL },
    ]);

    const ids = mapCategoryIds(
      backupCategories,
      [
        { id: 'new-sub-13', subEventId: 'new-futsal', name: 'Sub-13' },
        { id: 'other-cadete', subEventId: 'new-futsal', name: 'Cadete' },
      ],
      subEventIds,
    );

    expect(translateId(ids, 'old-sub-13')).toBe('new-sub-13');
    expect(translateId(ids, 'old-cadete')).toBe('old-cadete');
  });

  it('keeps the ids of the backup when the database already has them', () => {
    const ids = mapCategoryIds(
      backupCategories,
      [{ id: 'old-sub-13', subEventId: 'old-futsal', name: 'Sub-13' }],
      new Map(),
    );

    expect(translateId(ids, 'old-sub-13')).toBe('old-sub-13');
  });
});

describe('pickEditionId', () => {
  const reference = { editionId: 'old-edition', startDate: '2026-12-04' };

  it.each([
    {
      scenario: 'the edition of the backup when it still exists',
      editions: [
        { id: 'old-edition', year: 2025 },
        { id: 'new-edition', year: 2026 },
      ],
      expected: 'old-edition',
    },
    {
      scenario: 'the edition of the same year created again by the migrations',
      editions: [{ id: 'new-edition', year: 2026 }],
      expected: 'new-edition',
    },
    {
      scenario: 'nothing when no edition matches',
      editions: [{ id: 'x', year: 2025 }],
      expected: null,
    },
  ])('picks $scenario', ({ editions, expected }) => {
    expect(pickEditionId(editions, reference)).toBe(expected);
  });
});
