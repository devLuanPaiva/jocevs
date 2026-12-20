import { fetchApiResult } from '@/lib/api/server-fetch';
import { readBackup, readsFromBackup } from '@/lib/backup/read-backup';
import type { Category } from '../types';

async function loadCategory(categoryId: string): Promise<Category | null> {
  if (readsFromBackup()) {
    const categories = await readBackup<Category>('categories');
    return categories.find((category) => category.id === categoryId) ?? null;
  }
  return fetchApiResult<Category>(`/categories/${categoryId}`);
}

export async function getCategory(categoryId: string): Promise<Category | null> {
  try {
    return await loadCategory(categoryId);
  } catch {
    return null;
  }
}
