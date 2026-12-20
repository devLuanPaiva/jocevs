import type { BackupEntity } from '@/lib/backup/backup-entity';

export interface BackupStatus {
  entity: BackupEntity;
  files: number;
  updatedAt: string | null;
}

export interface BackupResult extends BackupStatus {
  count: number;
}

export interface BackupDefinition {
  entity: BackupEntity;
  title: string;
  description: string;
}

export interface BackupActionState {
  errorMessage: string | null;
  savedMessage: string | null;
}
