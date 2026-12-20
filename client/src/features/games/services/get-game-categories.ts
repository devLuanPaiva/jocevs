import { fetchApiPage } from '@/lib/api/server-fetch';
import { readBackup, readsFromBackup } from '@/lib/backup/read-backup';
import { categoriesOfSubEvent } from '../lib/backup-queries';
import type { Category } from '../types';

async function loadSubEventCategories(subEventId: string): Promise<Category[]> {
  if (readsFromBackup()) {
    return categoriesOfSubEvent(await readBackup<Category>('categories'), subEventId);
  }
  return fetchApiPage<Category>(`/sub-events/${subEventId}/categories`);
}

export async function getSubEventCategories(subEventId: string): Promise<Category[]> {
  try {
    return await loadSubEventCategories(subEventId);
  } catch {
    return [];
  }
}
