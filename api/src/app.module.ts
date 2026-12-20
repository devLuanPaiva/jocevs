import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateEnvironment } from './config/environment';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './resources/auth/auth.module';
import { BackupModule } from './resources/backup/backup.module';
import { CategoryModule } from './resources/category/category.module';
import { EditionModule } from './resources/edition/edition.module';
import { GalleryModule } from './resources/gallery/gallery.module';
import { LiveStreamModule } from './resources/live-stream/live-stream.module';
import { HealthModule } from './resources/health/health.module';
import { IndicatorModule } from './resources/indicator/indicator.module';
import { MatchModule } from './resources/match/match.module';
import { MatchGroupModule } from './resources/match-group/match-group.module';
import { ReportModule } from './resources/report/report.module';
import { StandingModule } from './resources/standing/standing.module';
import { SubEventModule } from './resources/sub-event/sub-event.module';
import { MatchImportModule } from './resources/match-import/match-import.module';
import { TeamImportModule } from './resources/team-import/team-import.module';
import { TeamModule } from './resources/team/team.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, cache: true, validate: validateEnvironment }),
    DatabaseModule,
    AuthModule,
    HealthModule,
    IndicatorModule,
    EditionModule,
    SubEventModule,
    CategoryModule,
    MatchGroupModule,
    TeamModule,
    TeamImportModule,
    MatchImportModule,
    MatchModule,
    StandingModule,
    ReportModule,
    BackupModule,
    GalleryModule,
    LiveStreamModule,
  ],
})
export class AppModule {}
