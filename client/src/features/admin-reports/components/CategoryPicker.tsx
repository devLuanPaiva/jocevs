'use client';

import type { ReactElement } from 'react';
import type { ModalityCategories } from '@/features/admin-teams/types';
import { categoryIdsOf, selectionStateOf, toggleSelection } from '../lib/report-selection';
import { SelectionCheckbox } from './SelectionCheckbox';

interface CategoryPickerProps {
  modalities: ModalityCategories[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
}

export function CategoryPicker({
  modalities,
  selectedIds,
  onChange,
}: Readonly<CategoryPickerProps>): ReactElement {
  const allIds = categoryIdsOf(modalities);
  const toggle = (ids: string[]) => (checked: boolean) =>
    onChange(toggleSelection(selectedIds, ids, checked));
  return (
    <div className="flex flex-col gap-3">
      <SelectionCheckbox
        label="Todas as modalidades e categorias"
        state={selectionStateOf(selectedIds, allIds)}
        onToggle={toggle(allIds)}
        emphasis
      />
      {modalities.map((modality) => {
        const ids = modality.categories.map(({ id }) => id);
        return (
          <fieldset
            key={modality.modalityLabel}
            className="flex flex-col gap-1 rounded-xl border border-admin-line p-3"
          >
            <legend className="sr-only">{modality.modalityLabel}</legend>
            <SelectionCheckbox
              label={modality.modalityLabel}
              state={selectionStateOf(selectedIds, ids)}
              onToggle={toggle(ids)}
              emphasis
            />
            <div className="grid gap-x-4 pl-8 sm:grid-cols-2">
              {modality.categories.map((category) => (
                <SelectionCheckbox
                  key={category.id}
                  label={category.label}
                  state={selectionStateOf(selectedIds, [category.id])}
                  onToggle={toggle([category.id])}
                />
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
