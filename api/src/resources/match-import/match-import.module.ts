import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Match } from '../match/entities/match.entity';
import { MatchModule } from '../match/match.module';
import { TeamModule } from '../team/team.module';
import { MatchImportController } from './controllers/match-import.controller';
import { MatchImportRepository } from './repository/match-import.repository';
import { MatchImportExistingService } from './services/match-import-existing.service';
import { MatchImportService } from './services/match-import.service';

@Module({
  imports: [TypeOrmModule.forFeature([Match]), MatchModule, TeamModule],
  controllers: [MatchImportController],
  providers: [MatchImportService, MatchImportExistingService, MatchImportRepository],
})
export class MatchImportModule {}
