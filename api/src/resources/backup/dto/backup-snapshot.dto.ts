import type { CategoryResponseDto } from '../../category/dto/category-response.dto';
import type { PhotoResponseDto } from '../../gallery/dto/photo-response.dto';
import type { MatchResponseDto } from '../../match/dto/match-response.dto';
import type { SubEventResponseDto } from '../../sub-event/dto/sub-event-response.dto';
import type { TeamResponseDto } from '../../team/dto/team-response.dto';
import type { BackupEntity } from '../enums/backup-entity.enum';
import type { GroupBackupDto } from './group-backup.dto';

export interface BackupSnapshot {
  subEvents: SubEventResponseDto[];
  categories: CategoryResponseDto[];
  teams: TeamResponseDto[];
  groups: GroupBackupDto[];
  matches: MatchResponseDto[];
  photos: PhotoResponseDto[];
  missing: BackupEntity[];
}
