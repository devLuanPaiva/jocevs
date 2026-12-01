import type { CourtLocation } from '../../match/enums/court-location.enum';
import { pairKey } from '../../match/rules/pair-key';
import { problem, type RuleProblem } from '../../match/rules/rule-problem';

export interface ImportMatchRow {
  categoryId: string;
  teamAId: string;
  teamBId: string;
  scheduledAt: string;
  location?: CourtLocation | null;
}

export interface ExistingTeam {
  id: string;
  groupId: string | null;
}

export interface ExistingMatchCategory {
  categoryId: string;
  teams: ExistingTeam[];
  groupPairings: string[];
}

export interface PlannedMatch {
  categoryId: string;
  groupId: string;
  teamAId: string;
  teamBId: string;
  scheduledAt: string;
  location: CourtLocation | null;
}

export interface MatchRowProblem extends RuleProblem {
  row: number;
}

export type MatchImportPlanResult =
  { plan: PlannedMatch[]; problem: null } | { plan: null; problem: MatchRowProblem };

type GroupResolution = { groupId: string } | RuleProblem;

export const FIXTURE_DUPLICATED = 'FIXTURE_DUPLICATED';

export function groupPairingKey(groupId: string, teamAId: string, teamBId: string): string {
  return `${groupId}:${pairKey(teamAId, teamBId)}`;
}

function findTeam(teams: ExistingTeam[], id: string): ExistingTeam | undefined {
  return teams.find((team) => team.id === id);
}

interface TeamPair {
  teamA: ExistingTeam;
  teamB: ExistingTeam;
}

function findGroupProblem({ teamA, teamB }: TeamPair): GroupResolution {
  if (!teamA.groupId) {
    return problem('TEAM_WITHOUT_GROUP', 'O time precisa estar em um grupo.', 'teamAId');
  }
  if (!teamB.groupId) {
    return problem('TEAM_WITHOUT_GROUP', 'O time precisa estar em um grupo.', 'teamBId');
  }
  return teamA.groupId === teamB.groupId
    ? { groupId: teamA.groupId }
    : problem('TEAM_NOT_IN_GROUP', 'Os dois times precisam ser do mesmo grupo.', 'teamBId');
}

function isProblem(value: object): value is RuleProblem {
  return 'code' in value;
}

function resolvePair(row: ImportMatchRow, teams: ExistingTeam[]): TeamPair | RuleProblem {
  const detail = 'O time informado é de outra categoria.';
  const teamA = findTeam(teams, row.teamAId);
  const teamB = findTeam(teams, row.teamBId);
  if (row.teamAId === row.teamBId) {
    return problem('SAME_TEAM', 'Os dois times da partida devem ser diferentes.', 'teamBId');
  }
  if (!teamA) {
    return problem('TEAM_NOT_IN_CATEGORY', detail, 'teamAId');
  }
  return teamB ? { teamA, teamB } : problem('TEAM_NOT_IN_CATEGORY', detail, 'teamBId');
}

function resolveGroup(row: ImportMatchRow, teams: ExistingTeam[]): GroupResolution {
  const pair = resolvePair(row, teams);
  return isProblem(pair) ? pair : findGroupProblem(pair);
}

function planRow(
  row: ImportMatchRow,
  rowNumber: number,
  state: ExistingMatchCategory,
): { match: PlannedMatch } | { problem: MatchRowProblem } {
  const resolved = resolveGroup(row, state.teams);
  if (isProblem(resolved)) {
    return { problem: { ...resolved, row: rowNumber } };
  }
  const key = groupPairingKey(resolved.groupId, row.teamAId, row.teamBId);
  if (state.groupPairings.includes(key)) {
    const detail = 'Este confronto já existe no grupo.';
    return { problem: { ...problem(FIXTURE_DUPLICATED, detail, 'teamBId'), row: rowNumber } };
  }
  state.groupPairings.push(key);
  return { match: { ...row, groupId: resolved.groupId, location: row.location ?? null } };
}

function toStates(existing: ExistingMatchCategory[]): Map<string, ExistingMatchCategory> {
  return new Map(
    existing.map((data) => [data.categoryId, { ...data, groupPairings: [...data.groupPairings] }]),
  );
}

function emptyState(categoryId: string): ExistingMatchCategory {
  return { categoryId, teams: [], groupPairings: [] };
}

export function planMatchImport(
  rows: ImportMatchRow[],
  existing: ExistingMatchCategory[],
): MatchImportPlanResult {
  const states = toStates(existing);
  const plan: PlannedMatch[] = [];
  for (const [index, row] of rows.entries()) {
    const state = states.get(row.categoryId) ?? emptyState(row.categoryId);
    const planned = planRow(row, index + 1, state);
    if ('problem' in planned) {
      return { plan: null, problem: planned.problem };
    }
    plan.push(planned.match);
  }
  return { plan, problem: null };
}
