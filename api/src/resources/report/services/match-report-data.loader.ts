import { Injectable } from '@nestjs/common';
import type { Match } from '../../match/entities/match.entity';
import { MatchService } from '../../match/services/match.service';
import { MatchGroupService } from '../../match-group/services/match-group.service';
import { TeamService } from '../../team/services/team.service';
import type { MatchEntrySources } from '../rules/match-entries.rule';
import type { CategoryNames } from '../rules/report-catalog.rule';

function namesById(items: { id: string; name: string }[]): Map<string, string> {
  return new Map(items.map((item) => [item.id, item.name]));
}

function teamIdsOf(matches: Match[]): string[] {
  return [...new Set(matches.flatMap((match) => [match.teamAId, match.teamBId]))];
}

@Injectable()
export class MatchReportDataLoader {
  public constructor(
    private readonly matchService: MatchService,
    private readonly matchGroupService: MatchGroupService,
    private readonly teamService: TeamService,
  ) {}

  public async load(categoryNames: Map<string, CategoryNames>): Promise<MatchEntrySources> {
    const categoryIds = [...categoryNames.keys()];
    const [matches, groups] = await Promise.all([
      this.matchService.listByCategories(categoryIds),
      this.matchGroupService.listByCategories(categoryIds),
    ]);
    const teams = await this.teamService.listByIds(teamIdsOf(matches));
    return { matches, teamNames: namesById(teams), groupNames: namesById(groups), categoryNames };
  }
}
