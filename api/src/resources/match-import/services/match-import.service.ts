import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { apiError } from '../../../common/errors/api-error';
import { MatchStage } from '../../match/enums/match.enums';
import type { MatchRecord } from '../../match/repository/match.repository';
import { MatchFixtureService } from '../../match/services/match-fixture.service';
import type { ImportMatchesDto } from '../dto/import-matches.dto';
import type { MatchImportResponseDto } from '../dto/match-import-response.dto';
import { MatchImportRepository } from '../repository/match-import.repository';
import { MatchImportExistingService } from './match-import-existing.service';
import {
  FIXTURE_DUPLICATED,
  planMatchImport,
  type MatchRowProblem,
  type PlannedMatch,
} from '../rules/match-import.rule';

function toException({ code, detail, field, row }: MatchRowProblem): Error {
  const error = apiError(code, `Linha ${row}: ${detail}`, `rows.${row - 1}.${field}`);
  return code === FIXTURE_DUPLICATED
    ? new ConflictException(error)
    : new BadRequestException(error);
}

function toRecord(planned: PlannedMatch, slug: string): MatchRecord {
  return {
    slug,
    categoryId: planned.categoryId,
    stage: MatchStage.GROUP,
    groupId: planned.groupId,
    round: null,
    bracketPosition: null,
    scheduledAt: new Date(planned.scheduledAt),
    location: planned.location,
    teamAId: planned.teamAId,
    teamBId: planned.teamBId,
  };
}

@Injectable()
export class MatchImportService {
  public constructor(
    private readonly matchImportRepository: MatchImportRepository,
    private readonly existingLoader: MatchImportExistingService,
    private readonly fixtures: MatchFixtureService,
  ) {}

  public async importMatches(input: ImportMatchesDto): Promise<MatchImportResponseDto> {
    const categoryIds = [...new Set(input.rows.map((row) => row.categoryId))];
    const existing = await Promise.all(categoryIds.map((id) => this.existingLoader.load(id)));
    const { plan, problem } = planMatchImport(input.rows, existing);
    if (problem) {
      throw toException(problem);
    }
    const records = await this.buildRecords(plan, categoryIds);
    return { matchesCreated: await this.matchImportRepository.saveAll(records) };
  }

  private async buildRecords(plan: PlannedMatch[], categoryIds: string[]): Promise<MatchRecord[]> {
    const byCategory = await Promise.all(
      categoryIds.map(async (categoryId) => {
        const planned = plan.filter((match) => match.categoryId === categoryId);
        const withSlugs = await this.fixtures.assignSlugs(categoryId, planned);
        return withSlugs.map((match) => toRecord(match, match.slug));
      }),
    );
    return byCategory.flat();
  }
}
