import { Injectable } from '@nestjs/common';
import type { MatchListItemDto } from '../../match/dto/match-list-item.dto';
import { toMatchListItem } from '../../match/mappers/match-list-item.mapper';
import { MatchListingService } from '../../match/services/match-listing.service';
import { MatchService } from '../../match/services/match.service';
import { EditionScopeLoader } from './edition-scope.loader';

@Injectable()
export class MatchBackupLoader {
  public constructor(
    private readonly scope: EditionScopeLoader,
    private readonly matchService: MatchService,
    private readonly matchListingService: MatchListingService,
  ) {}

  public async loadMatches(editionId: string): Promise<MatchListItemDto[]> {
    const categoryIds = await this.scope.categoryIds(editionId);
    if (categoryIds.length === 0) {
      return [];
    }
    const matches = await this.matchService.listByCategories(categoryIds);
    return (await this.matchListingService.attachDetails(matches)).map(toMatchListItem);
  }
}
