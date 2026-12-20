import { Module } from '@nestjs/common';
import { StorageModule } from '../../storage/storage.module';
import { CategoryModule } from '../category/category.module';
import { GalleryModule } from '../gallery/gallery.module';
import { MatchModule } from '../match/match.module';
import { StandingModule } from '../standing/standing.module';
import { SubEventModule } from '../sub-event/sub-event.module';
import { TeamModule } from '../team/team.module';
import { BackupController } from './controllers/backup.controller';
import { BackupDataLoader } from './services/backup-data.loader';
import { EditionScopeLoader } from './services/edition-scope.loader';
import { EventBackupLoader } from './services/event-backup.loader';
import { MatchBackupLoader } from './services/match-backup.loader';
import { TeamBackupLoader } from './services/team-backup.loader';
import { BackupService } from './services/backup.service';

@Module({
  imports: [
    StorageModule,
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
  ],
})
export class BackupModule {}
