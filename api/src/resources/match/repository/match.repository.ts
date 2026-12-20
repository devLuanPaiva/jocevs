import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  In,
  Like,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
  type FindOperator,
  type FindOptionsWhere,
} from 'typeorm';
import { escapeLikeText } from '../../../common/database/text-search';
import { Match } from '../entities/match.entity';
import type { CourtLocation } from '../enums/court-location.enum';
import {
  MatchResultType,
  MatchStatus,
  type MatchRound,
  type MatchStage,
} from '../enums/match.enums';

export interface MatchRecord {
  slug: string;
  categoryId: string;
  stage: MatchStage;
  groupId: string | null;
  round: MatchRound | null;
  bracketPosition: number | null;
  scheduledAt: Date;
  location: CourtLocation | null;
  teamAId: string;
  teamBId: string;
}

export type MatchChanges = Partial<
  Pick<MatchRecord, 'scheduledAt' | 'location' | 'teamAId' | 'teamBId'>
>;

export interface MatchResultRecord {
  resultType: MatchResultType;
  scoreA: number | null;
  scoreB: number | null;
  penaltiesA: number | null;
  penaltiesB: number | null;
  winnerId: string | null;
  finalizedById: string;
  finalizedAt: Date;
  bestPlayerName: string | null;
  bestPlayerPhotoKey: string | null;
  bestPlayerTeamId: string | null;
}

export interface MatchFilters {
  stage?: MatchStage;
  groupId?: string;
  round?: MatchRound;
  status?: MatchStatus;
  teamId?: string;
  scheduledFrom?: string;
  scheduledTo?: string;
}

function scheduledAtRange(from?: string, to?: string): FindOperator<Date> | undefined {
  if (from && to) {
    return Between(new Date(from), new Date(to));
  }
  if (from) {
    return MoreThanOrEqual(new Date(from));
  }
  return to ? LessThanOrEqual(new Date(to)) : undefined;
}

const DIRECT_FILTERS = ['stage', 'groupId', 'round', 'status'] as const;

function directFilters(filters: MatchFilters): FindOptionsWhere<Match> {
  const present = DIRECT_FILTERS.filter((key) => filters[key] !== undefined);
  return Object.fromEntries(present.map((key) => [key, filters[key]]));
}

function buildWhere(
  scope: FindOptionsWhere<Match>,
  filters: MatchFilters,
): FindOptionsWhere<Match>[] {
  const scheduledAt = scheduledAtRange(filters.scheduledFrom, filters.scheduledTo);
  const base: FindOptionsWhere<Match> = {
    ...scope,
    ...directFilters(filters),
    ...(scheduledAt && { scheduledAt }),
  };
  return filters.teamId
    ? [
        { ...base, teamAId: filters.teamId },
        { ...base, teamBId: filters.teamId },
      ]
    : [base];
}

@Injectable()
export class MatchRepository {
  public constructor(@InjectRepository(Match) private readonly repository: Repository<Match>) {}

  public findByCategory(categoryId: string, filters: MatchFilters): Promise<Match[]> {
    return this.repository.find({
      where: buildWhere({ categoryId }, filters),
      order: { scheduledAt: 'ASC', id: 'ASC' },
    });
  }

  public findByCategories(categoryIds: string[]): Promise<Match[]> {
    return this.repository.find({
      where: { categoryId: In(categoryIds) },
      order: { scheduledAt: 'ASC', id: 'ASC' },
    });
  }

  public findById(id: string): Promise<Match | null> {
    return this.repository.findOneBy({ id });
  }

  public findBySlug(slug: string): Promise<Match | null> {
    return this.repository.findOneBy({ slug });
  }

  public async findSlugsStartingWith(bases: string[]): Promise<string[]> {
    const matches = await this.repository.find({
      select: { slug: true },
      where: bases.map((base) => ({ slug: Like(`${escapeLikeText(base)}%`) })),
    });
    return matches.map((match) => match.slug);
  }

  public findBracketMatch(
    categoryId: string,
    round: MatchRound,
    bracketPosition: number,
  ): Promise<Match | null> {
    return this.repository.findOneBy({ categoryId, round, bracketPosition });
  }

  public create(record: MatchRecord): Promise<Match> {
    return this.repository.save(
      this.repository.create({ ...record, status: MatchStatus.SCHEDULED }),
    );
  }

  public createMany(records: MatchRecord[]): Promise<Match[]> {
    return this.repository.save(
      records.map((record) => this.repository.create({ ...record, status: MatchStatus.SCHEDULED })),
    );
  }

  public update(id: string, changes: MatchChanges): Promise<unknown> {
    return this.repository.update({ id }, changes);
  }

  public saveResult(id: string, result: MatchResultRecord): Promise<unknown> {
    return this.repository.update({ id }, { ...result, status: MatchStatus.FINALIZED });
  }

  public async resetFinalizedResults(): Promise<number> {
    const outcome = await this.repository.update(
      { status: MatchStatus.FINALIZED },
      {
        status: MatchStatus.SCHEDULED,
        resultType: MatchResultType.PLAYED,
        scoreA: null,
        scoreB: null,
        penaltiesA: null,
        penaltiesB: null,
        winnerId: null,
        finalizedById: null,
        finalizedAt: null,
        bestPlayerName: null,
        bestPlayerPhotoKey: null,
        bestPlayerTeamId: null,
      },
    );
    return outcome.affected ?? 0;
  }

  public updateBestPlayerPhoto(id: string, photoKey: string | null): Promise<unknown> {
    return this.repository.update({ id }, { bestPlayerPhotoKey: photoKey });
  }

  public remove(id: string): Promise<unknown> {
    return this.repository.delete({ id });
  }
}
