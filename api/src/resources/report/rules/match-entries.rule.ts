import type { Match } from '../../match/entities/match.entity';
import type { CategoryNames } from './report-catalog.rule';
import type { MatchReportEntry } from './match-report.rule';

export interface MatchEntrySources {
  matches: Match[];
  teamNames: Map<string, string>;
  groupNames: Map<string, string>;
  categoryNames: Map<string, CategoryNames>;
}

const UNKNOWN_TEAM = 'A definir';

function groupNameOf(match: Match, groupNames: Map<string, string>): string | undefined {
  return match.groupId ? groupNames.get(match.groupId) : undefined;
}

export function toMatchEntries(sources: MatchEntrySources): MatchReportEntry[] {
  return sources.matches.flatMap((match) => {
    const names = sources.categoryNames.get(match.categoryId);
    if (!names) {
      return [];
    }
    return [
      {
        match,
        ...names,
        groupName: groupNameOf(match, sources.groupNames),
        teamAName: sources.teamNames.get(match.teamAId) ?? UNKNOWN_TEAM,
        teamBName: sources.teamNames.get(match.teamBId) ?? UNKNOWN_TEAM,
      },
    ];
  });
}
