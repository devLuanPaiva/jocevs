import { Injectable, Logger } from '@nestjs/common';
import type { BackupSnapshot } from '../dto/backup-snapshot.dto';
import { BackupRestoreRepository } from '../repository/backup-restore.repository';
import { buildRestorePlan, type RestorePlan } from '../rules/restore-records.rule';
import { BackupReader } from './backup-reader.service';
import { RestoreTargetResolver } from './restore-target.resolver';

@Injectable()
export class BackupRestoreService {
  private readonly logger = new Logger(BackupRestoreService.name);

  public constructor(
    private readonly reader: BackupReader,
    private readonly targetResolver: RestoreTargetResolver,
    private readonly repository: BackupRestoreRepository,
  ) {}

  public read(): Promise<BackupSnapshot> {
    return this.reader.read();
  }

  public async restore(
    snapshot: BackupSnapshot,
    uploadedById: string | null,
  ): Promise<RestorePlan> {
    const target = await this.targetResolver.resolve(snapshot);
    const plan = buildRestorePlan(snapshot, { ...target, uploadedById });
    await this.repository.apply(plan);
    this.logger.log(`Restored the backup into edition ${target.editionId}`);
    return plan;
  }
}
