import type { ImportSport } from '@/features/admin-team-import/types';

export interface ImportTeamOption {
  id: string;
  name: string;
  abbreviation: string | null;
  groupId: string | null;
  groupName: string | null;
}

export interface MatchImportCategory {
  id: string;
  sport: ImportSport;
  name: string;
  teams: ImportTeamOption[];
}

export interface MatchDraft {
  key: string;
  categoryId: string | null;
  sport: string;
  categoryName: string;
  csvGroup: string;
  csvTeamA: string;
  csvTeamB: string;
  teamAId: string;
  teamBId: string;
  date: string;
  time: string;
  location: string;
}

export type EditableMatchField = 'teamAId' | 'teamBId' | 'date' | 'time' | 'location';

export interface MatchDraftChange {
  field: EditableMatchField;
  value: string;
}

export interface MatchImportRowPayload {
  categoryId: string;
  teamAId: string;
  teamBId: string;
  scheduledAt: string;
  location?: string;
}

export interface MatchSection {
  key: string;
  title: string;
  drafts: MatchDraft[];
}

export type MatchCsvParseResult =
  { ok: true; drafts: MatchDraft[] } | { ok: false; message: string };
