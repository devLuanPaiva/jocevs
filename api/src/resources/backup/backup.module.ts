import { Module } from '@nestjs/common';
import { StorageModule } from '../../storage/storage.module';
import { CategoryModule } from '../category/category.module';
import { EditionModule } from '../edition/edition.module';
import { GalleryModule } from '../gallery/gallery.module';
import { MatchModule } from '../match/match.module';
import { StandingModule } from '../standing/standing.module';
import { SubEventModule } from '../sub-event/sub-event.module';
import { TeamModule } from '../team/team.module';
import { BackupController } from './controllers/backup.controller';
import { BackupRestoreRepository } from './repository/backup-restore.repository';
import { BackupDataLoader } from './services/backup-data.loader';
import { BackupReader } from './services/backup-reader.service';
import { BackupRestoreService } from './services/backup-restore.service';
import { RestoreTargetResolver } from './services/restore-target.resolver';
import { EditionScopeLoader } from './services/edition-scope.loader';
import { EventBackupLoader } from './services/event-backup.loader';
import { MatchBackupLoader } from './services/match-backup.loader';
import { TeamBackupLoader } from './services/team-backup.loader';
import { BackupService } from './services/backup.service';

@Module({
  imports: [
    StorageModule,
    EditionModule,
    SubEventModule,
    CategoryModule,
    TeamModule,
    StandingModule,
    MatchModule,
    GalleryModule,
  ],
  controllers: [BackupController],
  providers: [
    EditionScopeLoader,
    EventBackupLoader,
    TeamBackupLoader,
    MatchBackupLoader,
    BackupDataLoader,
    BackupService,
    BackupReader,
    RestoreTargetResolver,
    BackupRestoreRepository,
    BackupRestoreService,
  ],
})
export class BackupModule {}
