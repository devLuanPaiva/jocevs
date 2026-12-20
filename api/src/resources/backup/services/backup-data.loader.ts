import { Injectable } from '@nestjs/common';
import { BackupEntity } from '../enums/backup-entity.enum';
import { EventBackupLoader } from './event-backup.loader';
import { MatchBackupLoader } from './match-backup.loader';
import { TeamBackupLoader } from './team-backup.loader';

type EditionLoader = (editionId: string) => Promise<unknown[]>;

@Injectable()
export class BackupDataLoader {
  private readonly loaders: Record<BackupEntity, EditionLoader>;

  public constructor(
    eventLoader: EventBackupLoader,
    teamLoader: TeamBackupLoader,
    matchLoader: MatchBackupLoader,
  ) {
    this.loaders = {
      [BackupEntity.SUB_EVENTS]: eventLoader.loadSubEvents.bind(eventLoader),
      [BackupEntity.CATEGORIES]: eventLoader.loadCategories.bind(eventLoader),
      [BackupEntity.TEAMS]: teamLoader.loadTeams.bind(teamLoader),
      [BackupEntity.GROUPS]: teamLoader.loadGroups.bind(teamLoader),
      [BackupEntity.MATCHES]: matchLoader.loadMatches.bind(matchLoader),
      [BackupEntity.GALLERIES]: eventLoader.loadPhotos.bind(eventLoader),
    };
  }

  public load(entity: BackupEntity, editionId: string): Promise<unknown[]> {
    return this.loaders[entity](editionId);
  }
}
