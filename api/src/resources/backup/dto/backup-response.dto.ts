import type { BackupEntity } from '../enums/backup-entity.enum';

export interface BackupStatusDto {
  entity: BackupEntity;
  files: number;
  updatedAt: string | null;
}

export interface BackupResultDto extends BackupStatusDto {
  count: number;
}
