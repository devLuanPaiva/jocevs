import { cache } from 'react';
import { fetchApiResult } from '@/lib/api/server-fetch';
import { readBackup, readsFromBackup } from '@/lib/backup/read-backup';
import { buildMatchDetail, findMatch } from '../lib/backup-queries';
import { isMatchId } from '../lib/match-identifier';
import type { Category, GroupBackup, Match, MatchDetail, MatchListItem, Team } from '../types';

export type { MatchDetail } from '../types';

async function fetchGroupName(groupId: string | null): Promise<string | null> {
  if (!groupId) {
    return null;
  }
  const group = await fetchApiResult<{ name: string }>(`/groups/${groupId}`);
  return group.name;
}

async function completeMatchDetail(match: Match): Promise<MatchDetail> {
  const [teamA, teamB, category, groupName] = await Promise.all([
    fetchApiResult<Team>(`/teams/${match.teamAId}`),
    fetchApiResult<Team>(`/teams/${match.teamBId}`),
    fetchApiResult<Category>(`/categories/${match.categoryId}`),
    fetchGroupName(match.groupId),
  ]);
  return { match, teamA, teamB, category, groupName };
}

export async function fetchMatchDetail(matchId: string): Promise<MatchDetail> {
  return completeMatchDetail(await fetchApiResult<Match>(`/matches/${matchId}`));
}

async function fetchMatchDetailBySlug(slug: string): Promise<MatchDetail> {
  const path = `/matches/slug/${encodeURIComponent(slug)}`;
  return completeMatchDetail(await fetchApiResult<Match>(path));
}

async function readMatchDetailFromBackup(identifier: string): Promise<MatchDetail | null> {
  const [matches, teams, groups] = await Promise.all([
    readBackup<MatchListItem>('matches'),
    readBackup<Team>('teams').catch((): Team[] => []),
    readBackup<GroupBackup>('groups').catch((): GroupBackup[] => []),
  ]);
  const item = findMatch(matches, identifier);
  return item ? buildMatchDetail({ item, teams, groups }) : null;
}

function loadMatchDetail(identifier: string): Promise<MatchDetail | null> {
  if (readsFromBackup()) {
    return readMatchDetailFromBackup(identifier);
  }
  return isMatchId(identifier) ? fetchMatchDetail(identifier) : fetchMatchDetailBySlug(identifier);
}

export const getMatchDetail = cache(async (identifier: string): Promise<MatchDetail | null> => {
  try {
    return await loadMatchDetail(identifier);
  } catch {
    return null;
  }
});
