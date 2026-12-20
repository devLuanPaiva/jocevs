import type { ModalityCategories } from '@/features/admin-teams/types';

export type SelectionState = 'all' | 'some' | 'none';

export function categoryIdsOf(modalities: ModalityCategories[]): string[] {
  return modalities.flatMap((modality) => modality.categories.map(({ id }) => id));
}

export function selectionStateOf(selectedIds: string[], ids: string[]): SelectionState {
  const chosen = ids.filter((id) => selectedIds.includes(id)).length;
  if (chosen === 0) {
    return 'none';
  }
  return chosen === ids.length ? 'all' : 'some';
}

export function toggleSelection(selectedIds: string[], ids: string[], checked: boolean): string[] {
  const others = selectedIds.filter((id) => !ids.includes(id));
  return checked ? [...others, ...ids] : others;
}
