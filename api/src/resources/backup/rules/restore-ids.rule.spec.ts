import type { CategoryResponseDto } from '../../category/dto/category-response.dto';
import type { SubEventResponseDto } from '../../sub-event/dto/sub-event-response.dto';
import { SubEventType } from '../../sub-event/enums/sub-event-type.enum';
import { mapCategoryIds, mapSubEventIds, translateId } from './restore-ids.rule';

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
