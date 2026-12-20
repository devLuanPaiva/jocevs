import { fetchApiResult } from '@/lib/api/server-fetch';
import { readsFromBackup } from '@/lib/backup/read-backup';
import type { ActiveLive } from '../types';

export async function getActiveLive(): Promise<ActiveLive | null> {
  if (readsFromBackup()) {
    return null;
  }
  try {
    return await fetchApiResult<ActiveLive>('/live-streams/active');
  } catch {
    return null;
  }
}
