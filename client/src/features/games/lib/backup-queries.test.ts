import { describe, expect, it } from 'vitest';
import type { Category, GroupBackup, MatchListItem, Team } from '../types';
import {
  buildMatchDetail,
  categoriesOfSubEvent,
  filterMatches,
  findMatch,
  standingsOfCategory,
} from './backup-queries';

function teamOf(id: string, name = id): Team {
  return { id, name } as Team;
}

function matchOf(id: string, overrides: Partial<MatchListItem>): MatchListItem {
  return {
    id,
    slug: `slug-${id}`,
    categoryId: 'sub-13',
    stage: 'GROUP',
    status: 'SCHEDULED',
    groupId: null,
    teamA: teamOf('team-a'),
    teamB: teamOf('team-b'),
    category: { id: 'sub-13', subEventId: 'futsal' } as Category,
    ...overrides,
  } as MatchListItem;
}

const matches = [
  matchOf('group-scheduled', {}),
  matchOf('group-finalized', { status: 'FINALIZED' }),
  matchOf('knockout', { stage: 'KNOCKOUT' }),
  matchOf('handball', {
    categoryId: 'cadete',
    category: { id: 'cadete', subEventId: 'handball' } as Category,
  }),
];

const idsOf = (items: { id: string }[]): string[] => items.map((item) => item.id);

describe('filterMatches', () => {
  it.each([
    { filters: {}, expected: ['group-scheduled', 'group-finalized', 'knockout', 'handball'] },
    { filters: { subEventId: 'handball' }, expected: ['handball'] },
    { filters: { categoryId: 'sub-13', stage: 'KNOCKOUT' }, expected: ['knockout'] },
    { filters: { subEventId: 'futsal', status: 'FINALIZED' }, expected: ['group-finalized'] },
  ] as const)('keeps the order of the api and applies $filters', ({ filters, expected }) => {
    expect(idsOf(filterMatches(matches, filters))).toEqual(expected);
  });
});

describe('findMatch', () => {
  it.each(['knockout', 'slug-knockout'])('finds the match by its id or its slug (%s)', (key) => {
    expect(findMatch(matches, key)?.id).toBe('knockout');
  });

  it('finds nothing for an unknown match', () => {
    expect(findMatch(matches, 'missing')).toBeUndefined();
  });
});

describe('categoriesOfSubEvent', () => {
  it('lists only the categories of the sub-event, in the order of the api', () => {
    const categories = [
      { id: 'b', subEventId: 'futsal' },
      { id: 'x', subEventId: 'handball' },
      { id: 'a', subEventId: 'futsal' },
    ] as Category[];

    expect(idsOf(categoriesOfSubEvent(categories, 'futsal'))).toEqual(['a', 'b']);
  });
});

const groups: GroupBackup[] = [
  { id: 'group-a', categoryId: 'sub-13', name: 'Grupo A', rows: [] },
  { id: 'group-x', categoryId: 'cadete', name: 'Grupo X', rows: [] },
];

describe('standingsOfCategory', () => {
  it('gives the standings of the groups of the category, as the api answers them', () => {
    expect(standingsOfCategory(groups, 'sub-13')).toEqual([
      { groupId: 'group-a', groupName: 'Grupo A', rows: [] },
    ]);
  });
});

describe('buildMatchDetail', () => {
  it('names the group and prefers the team saved in the latest team backup', () => {
    const item = matchOf('m', { groupId: 'group-a' });

    const detail = buildMatchDetail({ item, teams: [teamOf('team-a', 'Renamed')], groups });

    expect(detail.groupName).toBe('Grupo A');
    expect(detail.teamA.name).toBe('Renamed');
    expect(detail.teamB.name).toBe('team-b');
    expect(detail.match).not.toHaveProperty('teamA');
  });

  it('has no group name for a knockout match', () => {
    expect(buildMatchDetail({ item: matchOf('k', {}), teams: [], groups }).groupName).toBeNull();
  });
});
