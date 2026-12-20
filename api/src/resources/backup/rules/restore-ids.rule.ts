import type { CategoryResponseDto } from '../../category/dto/category-response.dto';
import type { SubEventResponseDto } from '../../sub-event/dto/sub-event-response.dto';
import type { SubEventType } from '../../sub-event/enums/sub-event-type.enum';

export type IdMap = Map<string, string>;

export interface ExistingSubEvent {
  id: string;
  type: SubEventType;
}

export interface ExistingCategory {
  id: string;
  subEventId: string;
  name: string;
}

export function translateId(ids: IdMap, id: string): string {
  return ids.get(id) ?? id;
}

export function mapSubEventIds(backup: SubEventResponseDto[], existing: ExistingSubEvent[]): IdMap {
  const existingByType = new Map(existing.map((subEvent) => [subEvent.type, subEvent.id]));
  return new Map(
    backup.map((subEvent) => [subEvent.id, existingByType.get(subEvent.type) ?? subEvent.id]),
  );
}

function categoryKey(subEventId: string, name: string): string {
  return `${subEventId}|${name}`;
}

export function mapCategoryIds(
  backup: CategoryResponseDto[],
  existing: ExistingCategory[],
  subEventIds: IdMap,
): IdMap {
  const existingByKey = new Map(
    existing.map((category) => [categoryKey(category.subEventId, category.name), category.id]),
  );
  return new Map(
    backup.map((category) => {
      const key = categoryKey(translateId(subEventIds, category.subEventId), category.name);
      return [category.id, existingByKey.get(key) ?? category.id];
    }),
  );
}

export interface ExistingEdition {
  id: string;
  year: number;
}

export interface BackupEditionReference {
  editionId: string;
  startDate: string;
}

export function pickEditionId(
  editions: ExistingEdition[],
  reference: BackupEditionReference,
): string | null {
  const year = Number(reference.startDate.slice(0, 4));
  const edition =
    editions.find(({ id }) => id === reference.editionId) ??
    editions.find((candidate) => candidate.year === year);
  return edition?.id ?? null;
}
