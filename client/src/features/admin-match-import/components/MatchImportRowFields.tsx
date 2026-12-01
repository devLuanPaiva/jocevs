import type { ReactElement } from 'react';
import type { EditableMatchField, ImportTeamOption, MatchDraft, MatchDraftChange } from '../types';
import { MatchImportScheduleFields } from './MatchImportScheduleFields';
import { MatchImportTeamSelect } from './MatchImportTeamSelect';

interface MatchImportRowFieldsProps {
  draft: MatchDraft;
  teams: ImportTeamOption[];
  problem: string | undefined;
  isFailed: boolean;
  onChange: (key: string, change: MatchDraftChange) => void;
  onRemove: (key: string) => void;
}

function RowProblem({ text }: { text: string }): ReactElement {
  return (
    <p role="alert" className="text-sm font-semibold text-danger">
      {text}
    </p>
  );
}

export function MatchImportRowFields({
  draft,
  teams,
  problem,
  isFailed,
  onChange,
  onRemove,
}: Readonly<MatchImportRowFieldsProps>): ReactElement {
  const hasIssue = Boolean(problem) || isFailed;
  const change = (field: EditableMatchField, value: string): void =>
    onChange(draft.key, { field, value });
  return (
    <li className={`flex flex-col gap-3 px-4 py-3 ${hasIssue ? 'bg-danger/5' : ''}`}>
      <div className="grid gap-3 sm:grid-cols-2">
        <MatchImportTeamSelect
          label="Time A"
          value={draft.teamAId}
          csvName={draft.csvTeamA}
          teams={teams}
          onChange={(teamId) => change('teamAId', teamId)}
        />
        <MatchImportTeamSelect
          label="Time B"
          value={draft.teamBId}
          csvName={draft.csvTeamB}
          teams={teams}
          onChange={(teamId) => change('teamBId', teamId)}
        />
      </div>
      <MatchImportScheduleFields
        draft={draft}
        onChange={change}
        onRemove={() => onRemove(draft.key)}
      />
      {problem ? <RowProblem text={problem} /> : null}
      {isFailed && !problem ? (
        <RowProblem text="A API recusou esta linha. Veja a mensagem no fim da página." />
      ) : null}
    </li>
  );
}
