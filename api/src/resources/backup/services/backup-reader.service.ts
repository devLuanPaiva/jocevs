import { Injectable } from '@nestjs/common';
import type { PaginatedResponse } from '../../../interceptors/pagination';
import { S3StorageService } from '../../../storage/services/s3-storage.service';
import type { BackupSnapshot } from '../dto/backup-snapshot.dto';
import { BackupEntity } from '../enums/backup-entity.enum';
import { backupPageKey } from '../rules/backup-files.rule';

type EntityItems = [BackupEntity, unknown[] | null];

const FIRST_PAGE = 1;

function pagesAfterFirst(totalPages: number): number[] {
  return Array.from({ length: Math.max(0, totalPages - FIRST_PAGE) }, (_, index) => index + 2);
}

function toSnapshot(entries: EntityItems[]): BackupSnapshot {
  const itemsOf = <T>(entity: BackupEntity): T[] =>
    (entries.find(([candidate]) => candidate === entity)?.[1] ?? []) as T[];
  return {
    subEvents: itemsOf(BackupEntity.SUB_EVENTS),
    categories: itemsOf(BackupEntity.CATEGORIES),
    teams: itemsOf(BackupEntity.TEAMS),
    groups: itemsOf(BackupEntity.GROUPS),
    matches: itemsOf(BackupEntity.MATCHES),
    photos: itemsOf(BackupEntity.GALLERIES),
    missing: entries.filter(([, items]) => items === null).map(([entity]) => entity),
  };
}

@Injectable()
export class BackupReader {
  public constructor(private readonly storage: S3StorageService) {}

  public async read(): Promise<BackupSnapshot> {
    const entries = await Promise.all(
      Object.values(BackupEntity).map(async (entity): Promise<EntityItems> => [
        entity,
        await this.readEntity(entity),
      ]),
    );
    return toSnapshot(entries);
  }

  private async readEntity(entity: BackupEntity): Promise<unknown[] | null> {
    const firstPage = await this.readPage(entity, FIRST_PAGE);
    if (!firstPage) {
      return null;
    }
    const otherPages = await Promise.all(
      pagesAfterFirst(firstPage.totalPages).map((page) => this.requirePage(entity, page)),
    );
    return [firstPage, ...otherPages].flatMap((page) => page.results);
  }

  private async readPage(entity: BackupEntity, page: number): Promise<PaginatedResponse | null> {
    const content = await this.storage.getDocument(backupPageKey(entity, page));
    return content === null ? null : (JSON.parse(content) as PaginatedResponse);
  }

  private async requirePage(entity: BackupEntity, page: number): Promise<PaginatedResponse> {
    const content = await this.readPage(entity, page);
    if (!content) {
      throw new Error(`O backup de ${entity} está incompleto: falta a página ${page}.`);
    }
    return content;
  }
}
