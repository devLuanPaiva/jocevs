import type {
  Category,
  GroupBackup,
  GroupStandings,
  MatchDetail,
  MatchFilters,
  MatchListItem,
  Team,
} from '../types';

type MatchField = (match: MatchListItem) => string;

const FILTER_FIELDS: Record<keyof MatchFilters, MatchField> = {
  subEventId: (match) => match.category.subEventId,
  categoryId: (match) => match.categoryId,
  status: (match) => match.status,
  stage: (match) => match.stage,
};

const FILTER_KEYS = Object.keys(FILTER_FIELDS) as (keyof MatchFilters)[];

function matchesFilters(match: MatchListItem, filters: MatchFilters): boolean {
  return FILTER_KEYS.every((key) => {
    const wanted = filters[key];
    return !wanted || FILTER_FIELDS[key](match) === wanted;
  });
}

export function filterMatches(matches: MatchListItem[], filters: MatchFilters): MatchListItem[] {
  return matches.filter((match) => matchesFilters(match, filters));
}

export function findMatch(matches: MatchListItem[], identifier: string): MatchListItem | undefined {
  return matches.find((match) => match.id === identifier || match.slug === identifier);
}

export function categoriesOfSubEvent(categories: Category[], subEventId: string): Category[] {
  return categories
    .filter((category) => category.subEventId === subEventId)
    .sort((first, second) => (first.id < second.id ? -1 : 1));
}

export function standingsOfCategory(groups: GroupBackup[], categoryId: string): GroupStandings[] {
  return groups
    .filter((group) => group.categoryId === categoryId)
    .map((group) => ({ groupId: group.id, groupName: group.name, rows: group.rows }));
}

export interface MatchDetailSources {
  item: MatchListItem;
  teams: Team[];
  groups: GroupBackup[];
}

export function buildMatchDetail({ item, teams, groups }: MatchDetailSources): MatchDetail {
  const { teamA, teamB, category, ...match } = item;
  const latestTeam = (team: Team): Team => teams.find(({ id }) => id === team.id) ?? team;
  return {
    match,
    teamA: latestTeam(teamA),
    teamB: latestTeam(teamB),
    category,
    groupName: groups.find((group) => group.id === match.groupId)?.name ?? null,
  };
}
