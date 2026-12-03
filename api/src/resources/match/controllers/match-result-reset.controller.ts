import { Controller, Post } from '@nestjs/common';
import { CurrentUser, RequirePermission } from '../../auth/decorators/decorators';
import type { AuthenticatedUser } from '../../auth/dto/authenticated-user.dto';
import { Permission } from '../../role/enums/permission.enum';
import type { MatchResultResetResponseDto } from '../dto/match-result-reset-response.dto';
import { MatchResultResetService } from '../services/match-result-reset.service';

@Controller('match-result-resets')
export class MatchResultResetController {
  public constructor(private readonly matchResultResetService: MatchResultResetService) {}

  @Post()
  @RequirePermission(Permission.MATCH_RESET_SCORES)
  public async resetAll(
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<MatchResultResetResponseDto> {
    return { matchesReset: await this.matchResultResetService.resetAll(actor.id) };
  }
}
