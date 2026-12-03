import type { ReactElement } from 'react';
import { COURT_LOCATION_OPTIONS } from '@/features/games/lib/court-location';
import { MATCH_IMPORT_INPUT_CLASS } from '../lib/match-import-styles';
import type { EditableMatchField, MatchDraft } from '../types';

interface MatchImportScheduleFieldsProps {
  draft: MatchDraft;
  onChange: (field: EditableMatchField, value: string) => void;
  onRemove: () => void;
}

const LABEL_CLASS = 'flex flex-col gap-1 text-xs font-semibold text-admin-muted';

export function MatchImportScheduleFields({
  draft,
  onChange,
  onRemove,
}: Readonly<MatchImportScheduleFieldsProps>): ReactElement {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <label className={LABEL_CLASS}>
        Data
        <input
          type="date"
          value={draft.date}
          onChange={(event) => onChange('date', event.target.value)}
          className={MATCH_IMPORT_INPUT_CLASS}
        />
      </label>
      <label className={LABEL_CLASS}>
        Horário
        <input
          type="time"
          value={draft.time}
          onChange={(event) => onChange('time', event.target.value)}
          className={MATCH_IMPORT_INPUT_CLASS}
        />
      </label>
      <label className={`${LABEL_CLASS} col-span-2 sm:col-span-1`}>
        Local
        <select
          value={draft.location}
          onChange={(event) => onChange('location', event.target.value)}
          className={MATCH_IMPORT_INPUT_CLASS}
        >
          {COURT_LOCATION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        onClick={onRemove}
        className="col-span-2 min-h-11 rounded-xl border border-admin-line px-4 text-sm font-semibold hover:border-danger hover:text-danger sm:col-span-1"
      >
        Remover
      </button>
    </div>
  );
}
