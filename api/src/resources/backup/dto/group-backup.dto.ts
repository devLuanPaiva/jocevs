import type { MatchGroupResponseDto } from '../../match-group/dto/match-group-response.dto';
import type { StandingRowResponseDto } from '../../standing/dto/standing-response.dto';

export interface GroupBackupDto extends MatchGroupResponseDto {
  rows: StandingRowResponseDto[];
}
