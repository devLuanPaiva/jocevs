import type { ReactElement } from 'react';
import { MATCH_IMPORT_INPUT_CLASS } from '../lib/match-import-styles';
import type { ImportTeamOption } from '../types';

interface MatchImportTeamSelectProps {
  label: string;
  value: string;
  csvName: string;
  teams: ImportTeamOption[];
  onChange: (teamId: string) => void;
}

function teamLabel(team: ImportTeamOption): string {
  return team.groupName ? `${team.name} · ${team.groupName}` : team.name;
}

export function MatchImportTeamSelect({
  label,
  value,
  csvName,
  teams,
  onChange,
}: Readonly<MatchImportTeamSelectProps>): ReactElement {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-admin-muted">
      <span>
        {label} <span className="font-normal">(arquivo: {csvName || '—'})</span>
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={MATCH_IMPORT_INPUT_CLASS}
      >
        <option value="">Selecione o time</option>
        {teams.map((team) => (
          <option key={team.id} value={team.id}>
            {teamLabel(team)}
          </option>
        ))}
      </select>
    </label>
  );
}
