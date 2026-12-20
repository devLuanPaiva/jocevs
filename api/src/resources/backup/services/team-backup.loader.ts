import { Injectable } from '@nestjs/common';
import { StandingService } from '../../standing/services/standing.service';
import type { TeamResponseDto } from '../../team/dto/team-response.dto';
import { toTeamResponse } from '../../team/mappers/team-response.mapper';
import { TeamService } from '../../team/services/team.service';
import type { GroupBackupDto } from '../dto/group-backup.dto';
import { EditionScopeLoader } from './edition-scope.loader';

@Injectable()
export class TeamBackupLoader {
  public constructor(
    private readonly scope: EditionScopeLoader,
    private readonly teamService: TeamService,
    private readonly standingService: StandingService,
  ) {}

  public async loadTeams(editionId: string): Promise<TeamResponseDto[]> {
    const categoryIds = await this.scope.categoryIds(editionId);
    if (categoryIds.length === 0) {
      return [];
    }
    return (await this.teamService.listByCategories(categoryIds)).map(toTeamResponse);
  }

  public async loadGroups(editionId: string): Promise<GroupBackupDto[]> {
    const categoryIds = await this.scope.categoryIds(editionId);
    const groupsByCategory = await Promise.all(
      categoryIds.map((categoryId) => this.loadGroupsOfCategory(categoryId)),
    );
    return groupsByCategory.flat();
  }

  private async loadGroupsOfCategory(categoryId: string): Promise<GroupBackupDto[]> {
    const standings = await this.standingService.listByCategory(categoryId);
    return standings.map(({ groupId, groupName, rows }) => ({
      id: groupId,
      categoryId,
      name: groupName,
      rows,
    }));
  }
}
