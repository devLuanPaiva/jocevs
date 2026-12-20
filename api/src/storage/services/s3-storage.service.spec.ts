import { NoSuchKey, type S3Client } from '@aws-sdk/client-s3';
import type { StorageSettings } from '../rules/storage-settings.rule';
import { S3StorageService } from './s3-storage.service';

const SETTINGS: StorageSettings = {
  region: 'sa-east-1',
  accessKeyId: 'key-id',
  secretAccessKey: 'secret',
  bucket: 'jocevs',
  endpoint: null,
  publicUrl: 'https://cdn.jocevs.com.br',
};

function createService(send: jest.Mock): S3StorageService {
  return new S3StorageService({ send } as unknown as S3Client, SETTINGS);
}

function sentInput(send: jest.Mock): Record<string, unknown> {
  return (send.mock.calls[0] as [{ input: Record<string, unknown> }])[0].input;
}

async function codeOf(action: () => unknown): Promise<string> {
  try {
    await action();
  } catch (error) {
    return (error as { response: { code: string } }).response.code;
  }
  throw new Error('it did not fail');
}

describe('S3StorageService', () => {
  it('saves a file in the bucket with the type and a cache that never expires', async () => {
    const send = jest.fn().mockResolvedValue({});

    await createService(send).put('teams/x/team-k-thumb.webp', Buffer.from('data'), 'image/webp');

    expect(sentInput(send)).toMatchObject({
      Bucket: 'jocevs',
      Key: 'teams/x/team-k-thumb.webp',
      ContentType: 'image/webp',
      CacheControl: 'public, max-age=31536000, immutable',
    });
  });

  it('saves a json document that the CDN must check again on every read', async () => {
    const send = jest.fn().mockResolvedValue({});

    await createService(send).putDocument('backup/teams/page-1.json', '{"status":"success"}');

    expect(sentInput(send)).toMatchObject({
      Key: 'backup/teams/page-1.json',
      ContentType: 'application/json; charset=utf-8',
      CacheControl: 'no-cache',
    });
  });

  it('lists every file of a folder, following the continuation of long listings', async () => {
    const modifiedAt = new Date('2026-12-20T12:00:00Z');
    const send = jest
      .fn()
      .mockResolvedValueOnce({
        Contents: [{ Key: 'backup/teams/page-1.json', LastModified: modifiedAt }],
        NextContinuationToken: 'next',
      })
      .mockResolvedValueOnce({ Contents: [{ Key: 'backup/teams/page-2.json' }] });

    const objects = await createService(send).list('backup/teams/');

    expect(objects).toEqual([
      { key: 'backup/teams/page-1.json', lastModified: modifiedAt },
      { key: 'backup/teams/page-2.json', lastModified: null },
    ]);
  });

  it('reads a json document as text and says when it does not exist', async () => {
    const send = jest
      .fn()
      .mockResolvedValueOnce({ Body: { transformToString: () => Promise.resolve('{"a":1}') } })
      .mockRejectedValueOnce(new NoSuchKey({ message: 'missing', $metadata: {} }));
    const service = createService(send);

    await expect(service.getDocument('backup/teams/page-1.json')).resolves.toBe('{"a":1}');
    await expect(service.getDocument('backup/teams/page-9.json')).resolves.toBeNull();
  });

  it('hides the AWS error from the person using the panel', async () => {
    const send = jest.fn().mockRejectedValue(new Error('AccessDenied: arn:aws:iam::1234:user/x'));

    const code = await codeOf(() => createService(send).put('k', Buffer.from('d'), 'image/webp'));

    expect(code).toBe('STORAGE_UNAVAILABLE');
  });

  it('removes several files in one call and does nothing for an empty list', async () => {
    const send = jest.fn().mockResolvedValue({});
    const service = createService(send);

    await service.remove([]);
    await service.remove(['a.webp', 'b.webp']);

    expect(send).toHaveBeenCalledTimes(1);
    expect(sentInput(send)).toMatchObject({
      Bucket: 'jocevs',
      Delete: { Objects: [{ Key: 'a.webp' }, { Key: 'b.webp' }] },
    });
  });

  it('gives the public address of a file on the CDN', () => {
    expect(createService(jest.fn()).publicUrl('teams/x/team-k-thumb.webp')).toBe(
      'https://cdn.jocevs.com.br/teams/x/team-k-thumb.webp',
    );
  });

  it('says the storage is not configured, instead of failing in a strange way', async () => {
    const service = new S3StorageService(null, null);

    expect(await codeOf(() => service.put('k', Buffer.from('d'), 'image/webp'))).toBe(
      'STORAGE_NOT_CONFIGURED',
    );
    expect(
      await codeOf(() => {
        service.assertConfigured();
      }),
    ).toBe('STORAGE_NOT_CONFIGURED');
  });
});
