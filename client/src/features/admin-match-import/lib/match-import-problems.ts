import type { ImportTeamOption, MatchDraft, MatchImportCategory } from '../types';

export type DraftProblems = Record<string, string>;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const SPORT_LABELS: Record<string, string> = { FUTSAL: 'Futsal', HANDBALL: 'Handebol' };

function isRealDate(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00Z`);
  return DATE_PATTERN.test(value) && parsed.toISOString().startsWith(value);
}

function findScheduleProblem({ date, time }: MatchDraft): string | null {
  if (!isRealDate(date)) {
    return 'Informe uma data válida, no formato AAAA-MM-DD.';
  }
  return TIME_PATTERN.test(time) ? null : 'Informe um horário válido, no formato HH:MM.';
}

function findTeam(teams: ImportTeamOption[], id: string): ImportTeamOption | undefined {
  return teams.find((team) => team.id === id);
}

function findGroupProblem(teamA: ImportTeamOption, teamB: ImportTeamOption): string | null {
  if (!teamA.groupId || !teamB.groupId) {
    return 'Os dois times precisam estar em um grupo.';
  }
  return teamA.groupId === teamB.groupId ? null : 'Os dois times precisam ser do mesmo grupo.';
}

function findTeamsProblem(draft: MatchDraft, teams: ImportTeamOption[]): string | null {
  const teamA = findTeam(teams, draft.teamAId);
  const teamB = findTeam(teams, draft.teamBId);
  if (!teamA || !teamB) {
    return 'Escolha os dois times da partida.';
  }
  return teamA.id === teamB.id
    ? 'Os dois times devem ser diferentes.'
    : findGroupProblem(teamA, teamB);
}

export function categoryLabel(draft: MatchDraft): string {
  return `${SPORT_LABELS[draft.sport] ?? draft.sport} · ${draft.categoryName}`;
}

function findDraftProblem(draft: MatchDraft, teams: ImportTeamOption[] | undefined): string | null {
  if (draft.categoryId === null || !teams) {
    return `Categoria não encontrada: ${categoryLabel(draft)}. Remova a linha ou corrija o arquivo.`;
  }
  return findTeamsProblem(draft, teams) ?? findScheduleProblem(draft);
}

function pairingIdentity(draft: MatchDraft): string {
  return `${draft.categoryId}:${[draft.teamAId, draft.teamBId].sort().join('|')}`;
}

function findRepeatedKeys(drafts: MatchDraft[]): Set<string> {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const draft of drafts) {
    const identity = pairingIdentity(draft);
    if (seen.has(identity)) {
      repeated.add(draft.key);
    }
    seen.add(identity);
  }
  return repeated;
}

export function findDraftProblems(
  drafts: MatchDraft[],
  categories: MatchImportCategory[],
): DraftProblems {
  const repeated = findRepeatedKeys(drafts);
  const problems: DraftProblems = {};
  for (const draft of drafts) {
    const teams = categories.find((category) => category.id === draft.categoryId)?.teams;
    const problem =
      findDraftProblem(draft, teams) ??
      (repeated.has(draft.key) ? 'Este confronto aparece mais de uma vez no arquivo.' : null);
    if (problem) {
      problems[draft.key] = problem;
    }
  }
  return problems;
}
