import { BackupEntity } from '../enums/backup-entity.enum';
import { buildBackupFiles, findLeftoverKeys, summarizeBackup } from './backup-files.rule';

const publicUrlOf = (key: string): string => `https://cdn.jocevs.com.br/${key}`;
const numbers = (size: number): number[] => Array.from({ length: size }, (_, index) => index);

function pagesOf(itemCount: number): Record<string, unknown>[] {
  return buildBackupFiles(BackupEntity.TEAMS, numbers(itemCount), publicUrlOf).map(
    (file) => JSON.parse(file.content) as Record<string, unknown>,
  );
}

describe('buildBackupFiles', () => {
  it('saves each page of 100 items in its own file inside the folder of the entity', () => {
    const files = buildBackupFiles(BackupEntity.MATCHES, numbers(250), publicUrlOf);

    expect(files.map((file) => file.key)).toEqual([
      'backup/matches/page-1.json',
      'backup/matches/page-2.json',
      'backup/matches/page-3.json',
    ]);
  });

  it('writes each file in the paginated format of the api, linking to the neighbour files', () => {
    const [first, middle, last] = pagesOf(250);

    expect(first).toEqual({
      status: 'success',
      count: 250,
      currentPage: 1,
      totalPages: 3,
      next: 'https://cdn.jocevs.com.br/backup/teams/page-2.json',
      previous: null,
      results: numbers(100),
    });
    expect(middle).toMatchObject({
      currentPage: 2,
      previous: 'https://cdn.jocevs.com.br/backup/teams/page-1.json',
      next: 'https://cdn.jocevs.com.br/backup/teams/page-3.json',
    });
    expect(last).toMatchObject({ currentPage: 3, next: null, results: numbers(250).slice(200) });
  });

  it.each([
    { scenario: 'nothing to save', itemCount: 0, pageCount: 1 },
    { scenario: 'exactly one full page', itemCount: 100, pageCount: 1 },
    { scenario: 'one item past a full page', itemCount: 101, pageCount: 2 },
  ])('writes $pageCount file(s) when there is $scenario', ({ itemCount, pageCount }) => {
    expect(pagesOf(itemCount)).toHaveLength(pageCount);
  });

  it('writes an empty first page, so the site can tell an empty backup from a missing one', () => {
    expect(pagesOf(0)[0]).toMatchObject({ count: 0, results: [], next: null });
  });
});

describe('findLeftoverKeys', () => {
  it('points out the pages of an older and longer backup that were not written again', () => {
    const written = buildBackupFiles(BackupEntity.TEAMS, numbers(150), publicUrlOf);

    expect(
      findLeftoverKeys(
        ['backup/teams/page-1.json', 'backup/teams/page-2.json', 'backup/teams/page-3.json'],
        written,
      ),
    ).toEqual(['backup/teams/page-3.json']);
  });
});

describe('summarizeBackup', () => {
  const savedAt = new Date('2026-12-20T15:30:00Z');

  it('counts the files of the entity and takes the date of its first page', () => {
    const objects = [
      { key: 'backup/teams/page-1.json', lastModified: savedAt },
      { key: 'backup/teams/page-2.json', lastModified: new Date('2026-12-20T15:31:00Z') },
      { key: 'backup/team-extra/page-1.json', lastModified: savedAt },
    ];

    expect(summarizeBackup(BackupEntity.TEAMS, objects)).toEqual({
      entity: BackupEntity.TEAMS,
      files: 2,
      updatedAt: '2026-12-20T15:30:00.000Z',
    });
  });

  it('says the entity was never saved when there is no file of it', () => {
    expect(summarizeBackup(BackupEntity.GROUPS, [])).toEqual({
      entity: BackupEntity.GROUPS,
      files: 0,
      updatedAt: null,
    });
  });
});
