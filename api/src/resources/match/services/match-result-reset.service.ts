import { Injectable, Logger } from '@nestjs/common';
import { MatchRepository } from '../repository/match.repository';

@Injectable()
export class MatchResultResetService {
  private readonly logger = new Logger(MatchResultResetService.name);

  public constructor(private readonly matchRepository: MatchRepository) {}

  public async resetAll(actorId: string): Promise<number> {
    const matchesReset = await this.matchRepository.resetFinalizedResults();
    this.logger.warn(`User ${actorId} reset the results of ${matchesReset} matches`);
    return matchesReset;
  }
}
