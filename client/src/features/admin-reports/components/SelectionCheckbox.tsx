'use client';

import type { ReactElement } from 'react';
import type { SelectionState } from '../lib/report-selection';

interface SelectionCheckboxProps {
  label: string;
  state: SelectionState;
  onToggle: (checked: boolean) => void;
  emphasis?: boolean;
}

export function SelectionCheckbox({
  label,
  state,
  onToggle,
  emphasis = false,
}: Readonly<SelectionCheckboxProps>): ReactElement {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center gap-3 ${emphasis ? 'font-semibold' : 'text-sm'}`}
    >
      <input
        type="checkbox"
        checked={state === 'all'}
        ref={(input) => {
          if (input) {
            input.indeterminate = state === 'some';
          }
        }}
        onChange={(event) => onToggle(event.target.checked)}
        className="size-5 cursor-pointer accent-brand-600"
      />
      {label}
    </label>
  );
}
