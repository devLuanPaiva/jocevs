import {
  DEFAULT_PAGE_LIMIT,
  buildPaginatedResponse,
  type PageWindow,
} from '../../../interceptors/pagination';
import type { BackupStatusDto } from '../dto/backup-response.dto';
import type { BackupEntity } from '../enums/backup-entity.enum';

export const BACKUP_ROOT_FOLDER = 'backup/';
export const BACKUP_PAGE_SIZE = DEFAULT_PAGE_LIMIT;

export interface BackupFile {
  key: string;
  content: string;
}

export interface StoredBackupObject {
  key: string;
  lastModified: Date | null;
}

export type PublicUrlOf = (key: string) => string;

export function backupFolder(entity: BackupEntity): string {
  return `${BACKUP_ROOT_FOLDER}${entity}/`;
}

export function backupPageKey(entity: BackupEntity, page: number): string {
  return `${backupFolder(entity)}page-${page}.json`;
}

function pageCount(itemCount: number): number {
  return Math.max(1, Math.ceil(itemCount / BACKUP_PAGE_SIZE));
}

function windowOfPage(pageIndex: number): PageWindow {
  return { offset: pageIndex * BACKUP_PAGE_SIZE, limit: BACKUP_PAGE_SIZE };
}

export function buildBackupFiles(
  entity: BackupEntity,
  items: unknown[],
  publicUrlOf: PublicUrlOf,
): BackupFile[] {
  const collection = { items, count: items.length, isPreSliced: false };
  const urlOfWindow = (window: PageWindow): string =>
    publicUrlOf(backupPageKey(entity, window.offset / BACKUP_PAGE_SIZE + 1));
  return Array.from({ length: pageCount(items.length) }, (_, pageIndex) => ({
    key: backupPageKey(entity, pageIndex + 1),
    content: JSON.stringify(
      buildPaginatedResponse(collection, windowOfPage(pageIndex), urlOfWindow),
    ),
  }));
}

export function findLeftoverKeys(storedKeys: string[], writtenFiles: BackupFile[]): string[] {
  const writtenKeys = new Set(writtenFiles.map((file) => file.key));
  return storedKeys.filter((key) => !writtenKeys.has(key));
}

export function summarizeBackup(
  entity: BackupEntity,
  objects: StoredBackupObject[],
): BackupStatusDto {
  const files = objects.filter((object) => object.key.startsWith(backupFolder(entity)));
  const firstPage = files.find((object) => object.key === backupPageKey(entity, 1));
  return {
    entity,
    files: files.length,
    updatedAt: firstPage?.lastModified?.toISOString() ?? null,
  };
}
