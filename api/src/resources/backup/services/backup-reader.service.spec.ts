import type { S3StorageService } from '../../../storage/services/s3-storage.service';
import { BackupEntity } from '../enums/backup-entity.enum';
import { BackupReader } from './backup-reader.service';

function pageOf(totalPages: number, results: unknown[]): string {
  return JSON.stringify({ status: 'success', totalPages, results });
}

function readerOf(files: Record<string, string>): BackupReader {
  const getDocument = (key: string): Promise<string | null> => Promise.resolve(files[key] ?? null);
  return new BackupReader({ getDocument } as unknown as S3StorageService);
}

describe('BackupReader', () => {
  it('joins every page of each entity and lists the entities never backed up', async () => {
    const snapshot = await readerOf({
      'backup/teams/page-1.json': pageOf(2, [{ id: 'a' }]),
      'backup/teams/page-2.json': pageOf(2, [{ id: 'b' }]),
      'backup/groups/page-1.json': pageOf(0, []),
    }).read();

    expect(snapshot.teams).toEqual([{ id: 'a' }, { id: 'b' }]);
    expect(snapshot.groups).toEqual([]);
    expect(snapshot.missing).toEqual([
      BackupEntity.SUB_EVENTS,
      BackupEntity.CATEGORIES,
      BackupEntity.MATCHES,
      BackupEntity.GALLERIES,
    ]);
  });

  it('refuses a backup with a missing page instead of restoring part of it', async () => {
    const reader = readerOf({ 'backup/matches/page-1.json': pageOf(3, [{ id: 'a' }]) });

    await expect(reader.read()).rejects.toThrow('O backup de matches está incompleto');
  });
});
