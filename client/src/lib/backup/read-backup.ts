import { cache } from 'react';
import type { ApiPage } from '@/lib/api/api-response';
import { getLandingDataSource, getMediaPublicUrl } from '@/lib/config/server-env';
import type { BackupEntity } from './backup-entity';

const FIRST_PAGE = 1;

export function readsFromBackup(): boolean {
  return getLandingDataSource() === 's3';
}

function backupPageUrl(entity: BackupEntity, page: number): string {
  return `${getMediaPublicUrl()}/backup/${entity}/page-${page}.json`;
}

async function fetchBackupPage(entity: BackupEntity, page: number): Promise<ApiPage<unknown>> {
  const response = await fetch(backupPageUrl(entity, page));
  if (!response.ok) {
    throw new Error(`Backup page ${page} of ${entity} answered ${response.status}`);
  }
  return (await response.json()) as ApiPage<unknown>;
}

function pagesAfterFirst(totalPages: number): number[] {
  return Array.from({ length: Math.max(0, totalPages - FIRST_PAGE) }, (_, index) => index + 2);
}

const readBackupItems = cache(async (entity: BackupEntity): Promise<unknown[]> => {
  const firstPage = await fetchBackupPage(entity, FIRST_PAGE);
  const otherPages = await Promise.all(
    pagesAfterFirst(firstPage.totalPages).map((page) => fetchBackupPage(entity, page)),
  );
  return [firstPage, ...otherPages].flatMap((page) => page.results);
});

export async function readBackup<T>(entity: BackupEntity): Promise<T[]> {
  return (await readBackupItems(entity)) as T[];
}
