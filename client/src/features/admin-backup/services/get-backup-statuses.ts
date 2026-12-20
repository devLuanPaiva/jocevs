import { fetchApiPage } from '@/lib/api/server-fetch';
import { requireSessionToken } from '@/lib/auth/current-user';
import type { BackupStatus } from '../types';

export async function getBackupStatuses(): Promise<BackupStatus[]> {
  const token = await requireSessionToken();
  try {
    return await fetchApiPage<BackupStatus>('/backups', token);
  } catch {
    return [];
  }
}
