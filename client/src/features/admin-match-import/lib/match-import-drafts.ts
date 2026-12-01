import { toScheduledAt } from '@/features/admin-matches/lib/match-schedule';
import type { MatchDraft, MatchDraftChange, MatchImportRowPayload, MatchSection } from '../types';
import { categoryLabel } from './match-import-problems';

export function updateDraft(
  drafts: MatchDraft[],
  key: string,
  { field, value }: MatchDraftChange,
): MatchDraft[] {
  return drafts.map((draft) => (draft.key === key ? { ...draft, [field]: value } : draft));
}

export function removeDraft(drafts: MatchDraft[], key: string): MatchDraft[] {
  return drafts.filter((draft) => draft.key !== key);
}

export function toImportPayload(drafts: MatchDraft[]): MatchImportRowPayload[] {
  return drafts.flatMap((draft) =>
    draft.categoryId === null
      ? []
      : [
          {
            categoryId: draft.categoryId,
            teamAId: draft.teamAId,
            teamBId: draft.teamBId,
            scheduledAt: toScheduledAt(draft.date, draft.time),
            ...(draft.location && { location: draft.location }),
          },
        ],
  );
}

export function groupDraftsByCategory(drafts: MatchDraft[]): MatchSection[] {
  const sections = new Map<string, MatchDraft[]>();
  for (const draft of drafts) {
    const key = categoryLabel(draft);
    sections.set(key, [...(sections.get(key) ?? []), draft]);
  }
  return [...sections].map(([key, sectionDrafts]) => ({
    key,
    title: key,
    drafts: sectionDrafts,
  }));
}
