import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Match } from '../../match/entities/match.entity';
import { MatchStatus } from '../../match/enums/match.enums';
import type { MatchRecord } from '../../match/repository/match.repository';

@Injectable()
export class MatchImportRepository {
  public constructor(@InjectRepository(Match) private readonly repository: Repository<Match>) {}

  public saveAll(records: MatchRecord[]): Promise<number> {
    return this.repository.manager.transaction(async (manager) => {
      await manager.save(
        Match,
        records.map((record) =>
          manager.create(Match, { ...record, status: MatchStatus.SCHEDULED }),
        ),
      );
      return records.length;
    });
  }
}
