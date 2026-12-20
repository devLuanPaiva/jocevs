import { afterEach, describe, expect, it, vi } from 'vitest';
import { readBackup, readsFromBackup } from './read-backup';

interface StoredPage {
  totalPages: number;
  results: number[];
}

function stubBucket(pages: Record<string, StoredPage>): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn((url: string) => {
    const page = pages[url];
    return Promise.resolve({
      ok: page !== undefined,
      status: page ? 200 : 404,
      json: () => Promise.resolve({ status: 'success', ...page }),
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

const CDN = 'https://cdn.example.com';

describe('readBackup', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('joins every page of the entity saved on the cdn, in order', async () => {
    vi.stubEnv('MEDIA_PUBLIC_URL', CDN);
    stubBucket({
      [`${CDN}/backup/teams/page-1.json`]: { totalPages: 3, results: [1, 2] },
      [`${CDN}/backup/teams/page-2.json`]: { totalPages: 3, results: [3, 4] },
      [`${CDN}/backup/teams/page-3.json`]: { totalPages: 3, results: [5] },
    });

    await expect(readBackup<number>('teams')).resolves.toEqual([1, 2, 3, 4, 5]);
  });

  it('reads an empty backup from its single page', async () => {
    vi.stubEnv('MEDIA_PUBLIC_URL', CDN);
    const fetchMock = stubBucket({
      [`${CDN}/backup/groups/page-1.json`]: { totalPages: 0, results: [] },
    });

    await expect(readBackup('groups')).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('fails instead of showing part of the data when a page is missing', async () => {
    vi.stubEnv('MEDIA_PUBLIC_URL', CDN);
    stubBucket({ [`${CDN}/backup/matches/page-1.json`]: { totalPages: 2, results: [1] } });

    await expect(readBackup('matches')).rejects.toThrow('answered 404');
  });
});

describe('readsFromBackup', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    { value: 's3', expected: true },
    { value: ' S3 ', expected: true },
    { value: 'api', expected: false },
    { value: '', expected: false },
  ])('reads from the backup only when the source is "s3" (got "$value")', ({ value, expected }) => {
    vi.stubEnv('LANDING_DATA_SOURCE', value);

    expect(readsFromBackup()).toBe(expected);
  });
});
