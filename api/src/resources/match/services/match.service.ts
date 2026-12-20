import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { apiError } from '../../../common/errors/api-error';
import { CategoryService } from '../../category/services/category.service';
import type { CreateMatchDto } from '../dto/create-match.dto';
import type { UpdateMatchDto } from '../dto/update-match.dto';
import type { Match } from '../entities/match.entity';
import { MatchStatus } from '../enums/match.enums';
import { MatchRepository, type MatchFilters } from '../repository/match.repository';
import { MatchFixtureService } from './match-fixture.service';

@Injectable()
export class MatchService {
  public constructor(
    private readonly matchRepository: MatchRepository,
    private readonly categoryService: CategoryService,
    private readonly fixtures: MatchFixtureService,
  ) {}

  public async listByCategory(categoryId: string, filters: MatchFilters): Promise<Match[]> {
    await this.categoryService.findByIdOrFail(categoryId);
    return this.matchRepository.findByCategory(categoryId, filters);
  }

  public listByCategories(categoryIds: string[]): Promise<Match[]> {
    return this.matchRepository.findByCategories(categoryIds);
  }

  public async findByIdOrFail(id: string): Promise<Match> {
    const match = await this.matchRepository.findById(id);
    if (!match) {
      throw new NotFoundException(apiError('MATCH_NOT_FOUND', 'Partida não encontrada.', 'id'));
    }
    return match;
  }

  public async findBySlugOrFail(slug: string): Promise<Match> {
    const match = await this.matchRepository.findBySlug(slug);
    if (!match) {
      throw new NotFoundException(apiError('MATCH_NOT_FOUND', 'Partida não encontrada.', 'slug'));
    }
    return match;
  }

  public async create(categoryId: string, input: CreateMatchDto): Promise<Match> {
    await this.categoryService.findByIdOrFail(categoryId);
    await this.fixtures.assertValid(categoryId, input);
    const slug = await this.fixtures.assignSlug(categoryId, input);
    return this.matchRepository.create({
      slug,
      categoryId,
      stage: input.stage,
      groupId: input.groupId ?? null,
      round: input.round ?? null,
      bracketPosition: null,
      scheduledAt: new Date(input.scheduledAt),
      location: input.location ?? null,
      teamAId: input.teamAId,
      teamBId: input.teamBId,
    });
  }

  public async update(id: string, changes: UpdateMatchDto): Promise<Match> {
    const current = await this.findByIdOrFail(id);
    if (changes.teamAId !== undefined || changes.teamBId !== undefined) {
      await this.assertTeamsCanChange(current, changes);
    }
    const { scheduledAt, ...rest } = changes;
    await this.matchRepository.update(id, {
      ...rest,
      ...(scheduledAt && { scheduledAt: new Date(scheduledAt) }),
    });
    return this.findByIdOrFail(id);
  }

  public async setBestPlayerPhoto(id: string, photoKey: string | null): Promise<void> {
    await this.matchRepository.updateBestPlayerPhoto(id, photoKey);
  }

  public async remove(id: string): Promise<void> {
    await this.findByIdOrFail(id);
    await this.matchRepository.remove(id);
  }

  private async assertTeamsCanChange(current: Match, changes: UpdateMatchDto): Promise<void> {
    if (current.status !== MatchStatus.SCHEDULED) {
      throw new ConflictException(
        apiError(
          'MATCH_ALREADY_FINALIZED',
          'Não é possível trocar os times de uma partida finalizada.',
          'teamAId',
        ),
      );
    }
    await this.fixtures.assertValid(current.categoryId, {
      stage: current.stage,
      groupId: current.groupId,
      round: current.round,
      teamAId: changes.teamAId ?? current.teamAId,
      teamBId: changes.teamBId ?? current.teamBId,
    });
  }
}
