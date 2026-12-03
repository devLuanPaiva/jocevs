import { describe, expect, it } from 'vitest';
import type { ImportTeamOption, MatchDraft, MatchImportCategory } from '../types';
import { findDraftProblems } from './match-import-problems';

function team(id: string, groupId: string | null): ImportTeamOption {
  return { id, name: id, abbreviation: null, groupId, groupName: groupId };
}

const CATEGORIES: MatchImportCategory[] = [
  {
    id: 'cadete',
    sport: 'HANDBALL',
    name: 'Cadete',
    teams: [
      team('one', 'a'),
      team('two', 'a'),
      team('three', 'a'),
      team('far', 'b'),
      team('loose', null),
    ],
  },
];

function draft(overrides: Partial<MatchDraft> = {}): MatchDraft {
  return {
    key: 'row-0',
    categoryId: 'cadete',
    sport: 'HANDBALL',
    categoryName: 'Cadete',
    csvGroup: 'A',
    csvTeamA: 'one',
    csvTeamB: 'two',
    teamAId: 'one',
    teamBId: 'two',
    date: '2026-12-05',
    time: '08:00',
    location: 'GYMNASIUM',
    ...overrides,
  };
}

function problemsOf(...drafts: MatchDraft[]): Record<string, string> {
  return findDraftProblems(drafts, CATEGORIES);
}

describe('findDraftProblems', () => {
  it('reports nothing for a complete list', () => {
    expect(problemsOf(draft(), draft({ key: 'row-1', teamBId: 'three' }))).toEqual({});
  });

  it.each([
    ['a category that was not found', { categoryId: null }, 'Categoria não encontrada'],
    ['a team that was not chosen', { teamBId: '' }, 'Escolha os dois times'],
    ['the same team on both sides', { teamBId: 'one' }, 'devem ser diferentes'],
    ['teams of different groups', { teamBId: 'far' }, 'mesmo grupo'],
    ['a team without group', { teamBId: 'loose' }, 'estar em um grupo'],
    ['an impossible date', { date: '2026-02-31' }, 'data válida'],
    ['a malformed date', { date: '05/12/2026' }, 'data válida'],
    ['an impossible time', { time: '25:00' }, 'horário válido'],
  ])('blocks %s', (_description, overrides, expected) => {
    expect(problemsOf(draft(overrides))['row-0']).toContain(expected);
  });

  it('accepts a match without a location', () => {
    expect(problemsOf(draft({ location: '' }))).toEqual({});
  });

  it('flags a repeated pairing, in any order, only from the second one', () => {
    const problems = problemsOf(draft(), draft({ key: 'row-1', teamAId: 'two', teamBId: 'one' }));

    expect(Object.keys(problems)).toEqual(['row-1']);
  });
});
