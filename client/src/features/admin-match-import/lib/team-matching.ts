import { normalizeSearch } from '@/lib/text/normalize-search';
import type { ImportTeamOption } from '../types';

type TeamNameOf = (team: ImportTeamOption) => string | null;

const NAME_OF: TeamNameOf = (team) => team.name;
const ABBREVIATION_OF: TeamNameOf = (team) => team.abbreviation;

function findUnique(
  teams: ImportTeamOption[],
  isMatch: (team: ImportTeamOption) => boolean,
): string {
  const found = teams.filter(isMatch);
  return found.length === 1 ? (found[0]?.id ?? '') : '';
}

function equalsBy(read: TeamNameOf, wanted: string): (team: ImportTeamOption) => boolean {
  return (team) => normalizeSearch(read(team) ?? '') === wanted;
}

function startsWithWord(team: ImportTeamOption, wanted: string): boolean {
  return normalizeSearch(team.name).startsWith(`${wanted} `);
}

export function findTeamId(teams: ImportTeamOption[], text: string): string {
  const wanted = normalizeSearch(text);
  if (wanted === '') {
    return '';
  }
  return (
    findUnique(teams, equalsBy(NAME_OF, wanted)) ||
    findUnique(teams, equalsBy(ABBREVIATION_OF, wanted)) ||
    findUnique(teams, (team) => startsWithWord(team, wanted))
  );
}
