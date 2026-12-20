import { fetchApiPage } from '@/lib/api/server-fetch';
import { readBackup, readsFromBackup } from '@/lib/backup/read-backup';
import { standingsOfCategory } from '../lib/backup-queries';
import type { GroupBackup, GroupStandings } from '../types';

async function loadCategoryStandings(categoryId: string): Promise<GroupStandings[]> {
  if (readsFromBackup()) {
    return standingsOfCategory(await readBackup<GroupBackup>('groups'), categoryId);
  }
  return fetchApiPage<GroupStandings>(`/categories/${categoryId}/standings`);
}

export async function getCategoryStandings(categoryId: string): Promise<GroupStandings[]> {
  try {
    return await loadCategoryStandings(categoryId);
  } catch {
    return [];
  }
}
