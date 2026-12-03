import { useActionState, useState } from 'react';
import { findFailedDraftKey } from '@/features/admin-team-import/lib/team-import-drafts';
import { INITIAL_FORM_ERROR_STATE, type FormErrorState } from '@/lib/forms/form-errors';
import { importMatchesAction } from '../actions/match-import-actions';
import { parseMatchImportCsv } from '../lib/match-import-csv';
import {
  groupDraftsByCategory,
  removeDraft,
  toImportPayload,
  updateDraft,
} from '../lib/match-import-drafts';
import { findDraftProblems, type DraftProblems } from '../lib/match-import-problems';
import type { MatchDraft, MatchDraftChange, MatchImportCategory, MatchSection } from '../types';

interface MatchImportControls {
  state: FormErrorState;
  formAction: (formData: FormData) => void;
  drafts: MatchDraft[];
  sections: MatchSection[];
  problems: DraftProblems;
  failedKey: string | null;
  fileMessage: string | null;
  payload: string;
  canSubmit: boolean;
  loadFile: (file: File) => Promise<void>;
  changeDraft: (key: string, change: MatchDraftChange) => void;
  removeRow: (key: string) => void;
}

export function useMatchImport(categories: MatchImportCategory[]): MatchImportControls {
  const [state, formAction] = useActionState(importMatchesAction, INITIAL_FORM_ERROR_STATE);
  const [drafts, setDrafts] = useState<MatchDraft[]>([]);
  const [fileMessage, setFileMessage] = useState<string | null>(null);
  const problems = findDraftProblems(drafts, categories);

  const loadFile = async (file: File): Promise<void> => {
    const result = parseMatchImportCsv(await file.text(), categories);
    setFileMessage(result.ok ? null : result.message);
    setDrafts(result.ok ? result.drafts : []);
  };

  return {
    state,
    formAction,
    drafts,
    sections: groupDraftsByCategory(drafts),
    problems,
    failedKey: findFailedDraftKey(drafts, state.errorField),
    fileMessage,
    payload: JSON.stringify(toImportPayload(drafts)),
    canSubmit: drafts.length > 0 && Object.keys(problems).length === 0,
    loadFile,
    changeDraft: (key, change) => setDrafts((current) => updateDraft(current, key, change)),
    removeRow: (key) => setDrafts((current) => removeDraft(current, key)),
  };
}
