import { Injectable } from '@nestjs/common';
import { MatchStage } from '../../match/enums/match.enums';
import { MatchService } from '../../match/services/match.service';
import { TeamService } from '../../team/services/team.service';
import { groupPairingKey, type ExistingMatchCategory } from '../rules/match-import.rule';

@Injectable()
export class MatchImportExistingService {
  public constructor(
    private readonly matchService: MatchService,
    private readonly teamService: TeamService,
  ) {}

  public async load(categoryId: string): Promise<ExistingMatchCategory> {
    const [teams, matches] = await Promise.all([
      this.teamService.listByCategory(categoryId, {}),
      this.matchService.listByCategory(categoryId, { stage: MatchStage.GROUP }),
    ]);
    return {
      categoryId,
      teams: teams.map(({ id, groupId }) => ({ id, groupId })),
      groupPairings: matches.map((match) =>
        groupPairingKey(match.groupId ?? '', match.teamAId, match.teamBId),
      ),
    };
  }
}
