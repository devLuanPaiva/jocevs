import type { ReactElement } from 'react';
import type { DraftProblems } from '../lib/match-import-problems';
import type { ImportTeamOption, MatchDraftChange, MatchSection } from '../types';
import { MatchImportRowFields } from './MatchImportRowFields';

interface MatchImportCategorySectionProps {
  section: MatchSection;
  teams: ImportTeamOption[];
  problems: DraftProblems;
  failedKey: string | null;
  onChange: (key: string, change: MatchDraftChange) => void;
  onRemove: (key: string) => void;
}

export function MatchImportCategorySection({
  section,
  teams,
  problems,
  failedKey,
  onChange,
  onRemove,
}: Readonly<MatchImportCategorySectionProps>): ReactElement {
  const count = section.drafts.length;
  return (
    <section
      aria-label={section.title}
      className="overflow-hidden rounded-2xl border border-admin-line bg-admin-surface"
    >
      <h2 className="border-b border-admin-line bg-admin-canvas px-4 py-2 text-xs font-bold uppercase tracking-wide text-admin-muted">
        {section.title} · {count} {count === 1 ? 'partida' : 'partidas'}
      </h2>
      <ul className="divide-y divide-admin-line">
        {section.drafts.map((draft) => (
          <MatchImportRowFields
            key={draft.key}
            draft={draft}
            teams={teams}
            problem={problems[draft.key]}
            isFailed={draft.key === failedKey}
            onChange={onChange}
            onRemove={onRemove}
          />
        ))}
      </ul>
    </section>
  );
}
