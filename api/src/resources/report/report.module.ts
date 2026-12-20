import { Module } from '@nestjs/common';
import { CategoryModule } from '../category/category.module';
import { EditionModule } from '../edition/edition.module';
import { MatchGroupModule } from '../match-group/match-group.module';
import { MatchModule } from '../match/match.module';
import { StandingModule } from '../standing/standing.module';
import { SubEventModule } from '../sub-event/sub-event.module';
import { TeamModule } from '../team/team.module';
import { ReportController } from './controllers/report.controller';
import { MatchReportDataLoader } from './services/match-report-data.loader';
import { MatchReportService } from './services/match-report.service';
import { ReportCatalogService } from './services/report-catalog.service';
import { StandingReportService } from './services/standing-report.service';

@Module({
  imports: [
    EditionModule,
    SubEventModule,
    CategoryModule,
    MatchModule,
    MatchGroupModule,
    TeamModule,
    StandingModule,
  ],
  controllers: [ReportController],
  providers: [
    ReportCatalogService,
    MatchReportDataLoader,
    MatchReportService,
    StandingReportService,
  ],
})
export class ReportModule {}
