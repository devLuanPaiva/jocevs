import { SPORT_BY_MODALITY } from '@/features/admin-team-import/services/get-import-categories';
import { fetchChampionshipCategories } from '@/features/admin-teams/services/fetch-championship-categories';
import type { MatchGroup } from '@/features/admin-teams/types';
import type { Category, Team } from '@/features/games/types';
import type { ModalitySlug } from '@/features/games/lib/game-filters';
import { fetchApiPage } from '@/lib/api/server-fetch';
import type { ImportTeamOption, MatchImportCategory } from '../types';

const MAX_ITEMS = 1000;

function toTeamOption(team: Team, groups: MatchGroup[]): ImportTeamOption {
  return {
    id: team.id,
    name: team.name,
    abbreviation: team.abbreviation,
    groupId: team.groupId,
    groupName: groups.find((group) => group.id === team.groupId)?.name ?? null,
  };
}

async function loadCategory(
  category: Category,
  modality: ModalitySlug,
): Promise<MatchImportCategory> {
  const [groups, teams] = await Promise.all([
    fetchApiPage<MatchGroup>(`/categories/${category.id}/groups?limit=${MAX_ITEMS}`),
    fetchApiPage<Team>(`/categories/${category.id}/teams?limit=${MAX_ITEMS}`),
  ]);
  return {
    id: category.id,
    sport: SPORT_BY_MODALITY[modality],
    name: category.name,
    teams: teams.map((team) => toTeamOption(team, groups)),
  };
}

export async function getMatchImportCategories(): Promise<MatchImportCategory[]> {
  const modalities = await fetchChampionshipCategories();
  return Promise.all(
    modalities.flatMap(({ modality, categories }) =>
      categories.map((category) => loadCategory(category, modality.slug)),
    ),
  );
}
