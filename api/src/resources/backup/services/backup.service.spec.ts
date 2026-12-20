import type { S3StorageService } from '../../../storage/services/s3-storage.service';
import { BackupEntity } from '../enums/backup-entity.enum';
import type { BackupDataLoader } from './backup-data.loader';
import { BackupService } from './backup.service';

const EDITION_ID = '7f1c2a90-3b4d-4e5f-8a6b-1c2d3e4f5a6b';

class InMemoryBucket {
  public readonly files = new Map<string, string>();

  public readonly assertConfigured = jest.fn();

  public publicUrl(key: string): string {
    return `https://cdn.jocevs.com.br/${key}`;
  }

  public putDocument(key: string, content: string): Promise<void> {
    this.files.set(key, content);
    return Promise.resolve();
  }

  public list(prefix: string): Promise<{ key: string; lastModified: Date | null }[]> {
    const keys = [...this.files.keys()].filter((key) => key.startsWith(prefix));
    return Promise.resolve(keys.map((key) => ({ key, lastModified: new Date() })));
  }

  public remove(keys: string[]): Promise<void> {
    keys.forEach((key) => this.files.delete(key));
    return Promise.resolve();
  }
}

function createService(itemCount: number, bucket: InMemoryBucket): BackupService {
  const items = Array.from({ length: itemCount }, (_, index) => ({ id: String(index) }));
  const loader = { load: jest.fn().mockResolvedValue(items) } as unknown as BackupDataLoader;
  return new BackupService(bucket as unknown as S3StorageService, loader);
}

describe('BackupService', () => {
  it('replaces the previous backup, leaving no page of it behind when the list got shorter', async () => {
    const bucket = new InMemoryBucket();
    bucket.files.set('backup/matches/page-3.json', '{}');
    bucket.files.set('backup/teams/page-1.json', '{"kept":true}');

    const result = await createService(150, bucket).create({
      editionId: EDITION_ID,
      entity: BackupEntity.MATCHES,
    });

    expect([...bucket.files.keys()].sort((first, second) => first.localeCompare(second))).toEqual([
      'backup/matches/page-1.json',
      'backup/matches/page-2.json',
      'backup/teams/page-1.json',
    ]);
    expect(result).toMatchObject({ entity: BackupEntity.MATCHES, count: 150, files: 2 });
  });

  it('reports every entity, including the ones never saved', async () => {
    const bucket = new InMemoryBucket();
    bucket.files.set('backup/teams/page-1.json', '{}');

    const statuses = await createService(0, bucket).listStatus();

    expect(statuses.map(({ entity, files }) => [entity, files])).toEqual([
      [BackupEntity.SUB_EVENTS, 0],
      [BackupEntity.CATEGORIES, 0],
      [BackupEntity.TEAMS, 1],
      [BackupEntity.GROUPS, 0],
      [BackupEntity.MATCHES, 0],
      [BackupEntity.GALLERIES, 0],
    ]);
  });
});
