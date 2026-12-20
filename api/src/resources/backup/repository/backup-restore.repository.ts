import { Injectable } from '@nestjs/common';
import { DataSource, type EntityManager, type EntityTarget, type ObjectLiteral } from 'typeorm';
import { Category } from '../../category/entities/category.entity';
import { Photo } from '../../gallery/entities/photo.entity';
import { MatchGroup } from '../../match-group/entities/match-group.entity';
import { Match } from '../../match/entities/match.entity';
import { QualifiedTeam } from '../../qualification/entities/qualified-team.entity';
import { SubEvent } from '../../sub-event/entities/sub-event.entity';
import { Team } from '../../team/entities/team.entity';
import type { RestorePlan } from '../rules/restore-records.rule';

const ROWS_PER_STATEMENT = 500;
const BY_ID = ['id'];

interface UpsertBatch<T extends ObjectLiteral> {
  target: EntityTarget<T>;
  rows: T[];
  conflictPaths: string[];
}

async function upsertInChunks<T extends ObjectLiteral>(
  manager: EntityManager,
  { target, rows, conflictPaths }: UpsertBatch<T>,
): Promise<void> {
  for (let start = 0; start < rows.length; start += ROWS_PER_STATEMENT) {
    const chunk = rows.slice(start, start + ROWS_PER_STATEMENT);
    await manager.upsert(target, chunk, conflictPaths);
  }
}

function batchesInWritingOrder(plan: RestorePlan): UpsertBatch<ObjectLiteral>[] {
  return [
    { target: SubEvent, rows: plan.subEvents, conflictPaths: BY_ID },
    { target: Category, rows: plan.categories, conflictPaths: BY_ID },
    { target: MatchGroup, rows: plan.groups, conflictPaths: BY_ID },
    { target: Team, rows: plan.teams, conflictPaths: BY_ID },
    { target: Match, rows: plan.matches, conflictPaths: BY_ID },
    { target: QualifiedTeam, rows: plan.qualifiedTeams, conflictPaths: ['groupId', 'teamId'] },
    { target: Photo, rows: plan.photos, conflictPaths: BY_ID },
  ];
}

@Injectable()
export class BackupRestoreRepository {
  public constructor(private readonly dataSource: DataSource) {}

  public apply(plan: RestorePlan): Promise<void> {
    return this.dataSource.transaction(async (manager) => {
      for (const batch of batchesInWritingOrder(plan)) {
        await upsertInChunks(manager, batch);
      }
    });
  }
}
