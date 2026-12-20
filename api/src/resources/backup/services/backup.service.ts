import { Injectable, Logger } from '@nestjs/common';
import { S3StorageService } from '../../../storage/services/s3-storage.service';
import type { BackupResultDto, BackupStatusDto } from '../dto/backup-response.dto';
import { BackupEntity } from '../enums/backup-entity.enum';
import {
  BACKUP_ROOT_FOLDER,
  backupFolder,
  buildBackupFiles,
  findLeftoverKeys,
  summarizeBackup,
  type BackupFile,
} from '../rules/backup-files.rule';
import { BackupDataLoader } from './backup-data.loader';

export interface BackupRequest {
  editionId: string;
  entity: BackupEntity;
}

@Injectable()
export class BackupService {
  private readonly logger = new Logger(BackupService.name);

  public constructor(
    private readonly storage: S3StorageService,
    private readonly dataLoader: BackupDataLoader,
  ) {}

  public async create({ editionId, entity }: BackupRequest): Promise<BackupResultDto> {
    this.storage.assertConfigured();
    const items = await this.dataLoader.load(entity, editionId);
    const files = buildBackupFiles(entity, items, (key) => this.storage.publicUrl(key));
    const stored = await this.storage.list(backupFolder(entity));
    await this.writeFiles(files);
    await this.storage.remove(
      findLeftoverKeys(
        stored.map((object) => object.key),
        files,
      ),
    );
    this.logger.log(`Backed up ${items.length} ${entity} in ${files.length} files`);
    return {
      entity,
      count: items.length,
      files: files.length,
      updatedAt: new Date().toISOString(),
    };
  }

  public async listStatus(): Promise<BackupStatusDto[]> {
    const objects = await this.storage.list(BACKUP_ROOT_FOLDER);
    return Object.values(BackupEntity).map((entity) => summarizeBackup(entity, objects));
  }

  private async writeFiles([firstPage, ...otherPages]: BackupFile[]): Promise<void> {
    await Promise.all(otherPages.map((file) => this.storage.putDocument(file.key, file.content)));
    if (firstPage) {
      await this.storage.putDocument(firstPage.key, firstPage.content);
    }
  }
}
