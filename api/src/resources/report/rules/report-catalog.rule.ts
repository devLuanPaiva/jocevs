import type { Gender } from '../../category/enums/gender.enum';
import type { SubEventType } from '../../sub-event/enums/sub-event-type.enum';
import { categoryLabel, MODALITY_LABELS } from './report-labels';
import type { ReportModality } from './report-selection.rule';

export interface CatalogSubEvent {
  id: string;
  type: SubEventType;
}

export interface CatalogCategory {
  id: string;
  subEventId: string;
  name: string;
  gender: Gender;
}

export interface CategoryNames {
  modalityLabel: string;
  categoryLabel: string;
}

const MODALITY_ORDER = Object.keys(MODALITY_LABELS);
const naturalOrder = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

function modalityRank(subEvent: CatalogSubEvent): number {
  return MODALITY_ORDER.indexOf(subEvent.type);
}

function toModality(subEvent: CatalogSubEvent, categories: CatalogCategory[]): ReportModality {
  return {
    label: MODALITY_LABELS[subEvent.type] ?? subEvent.type,
    categories: categories
      .filter((category) => category.subEventId === subEvent.id)
      .map((category) => ({ id: category.id, label: categoryLabel(category) }))
      .sort((first, second) => naturalOrder.compare(first.label, second.label)),
  };
}

export function buildCatalog(
  subEvents: CatalogSubEvent[],
  categories: CatalogCategory[],
): ReportModality[] {
  return subEvents
    .filter((subEvent) => modalityRank(subEvent) >= 0)
    .sort((first, second) => modalityRank(first) - modalityRank(second))
    .map((subEvent) => toModality(subEvent, categories));
}

export function nameCategories(modalities: ReportModality[]): Map<string, CategoryNames> {
  return new Map(
    modalities.flatMap((modality) =>
      modality.categories.map((category) => [
        category.id,
        { modalityLabel: modality.label, categoryLabel: category.label },
      ]),
    ),
  );
}
