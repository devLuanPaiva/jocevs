import type { MatchResponseDto } from '../../match/dto/match-response.dto';
import type { BackupSnapshot } from '../dto/backup-snapshot.dto';
import { buildRestorePlan, type RestoreContext } from './restore-records.rule';

const standing = { teamId: 'team-a', position: 1, points: 3 };

const snapshot = {
  subEvents: [{ id: 'old-futsal', editionId: 'old-edition', type: 'JOCEV_FUTSAL' }],
  categories: [{ id: 'old-sub-13', subEventId: 'old-futsal', name: 'Sub-13' }],
  teams: [{ id: 'team-a', categoryId: 'old-sub-13', groupId: 'group-a', name: 'Centro' }],
  groups: [
    {
      id: 'group-a',
      categoryId: 'old-sub-13',
      name: 'Grupo A',
      rows: [
        { ...standing, qualifiedPosition: 1 },
        { ...standing, teamId: 'team-b', qualifiedPosition: null },
      ],
    },
  ],
  matches: [
    {
      id: 'match-1',
      categoryId: 'old-sub-13',
      scheduledAt: '2026-12-10T13:00:00.000Z',
      finalizedAt: null,
      bestPlayer: { name: 'Ana', photoKey: 'best.webp', teamId: 'team-a' },
    } as MatchResponseDto,
  ],
  photos: [
    {
      id: 'photo-1',
      subEventId: 'old-futsal',
      photoKey: 'sub-events/futsal/photo-1.webp',
      sortOrder: 4,
      createdAt: '2026-12-11T10:00:00.000Z',
    },
  ],
  missing: [],
} as unknown as BackupSnapshot;

function contextWith(uploadedById: string | null): RestoreContext {
  return {
    editionId: 'new-edition',
    subEventIds: new Map([['old-futsal', 'new-futsal']]),
    categoryIds: new Map([['old-sub-13', 'new-sub-13']]),
    uploadedById,
  };
}

describe('buildRestorePlan', () => {
  const plan = buildRestorePlan(snapshot, contextWith('admin-id'));

  it('moves sub-events and categories to the records the database already has', () => {
    expect(plan.subEvents[0]).toMatchObject({ id: 'new-futsal', editionId: 'new-edition' });
    expect(plan.categories[0]).toMatchObject({ id: 'new-sub-13', subEventId: 'new-futsal' });
  });

  it('keeps the ids of groups, teams and matches but links them to the translated category', () => {
    expect(plan.groups).toEqual([{ id: 'group-a', categoryId: 'new-sub-13', name: 'Grupo A' }]);
    expect(plan.teams[0]).toMatchObject({ id: 'team-a', categoryId: 'new-sub-13' });
    expect(plan.matches[0]).toMatchObject({ id: 'match-1', categoryId: 'new-sub-13' });
  });

  it('brings back the dates, the best player and leaves out who finalized the match', () => {
    expect(plan.matches[0]).toMatchObject({
      scheduledAt: new Date('2026-12-10T13:00:00.000Z'),
      finalizedAt: null,
      finalizedById: null,
      bestPlayerName: 'Ana',
      bestPlayerPhotoKey: 'best.webp',
      bestPlayerTeamId: 'team-a',
    });
  });

  it('recreates only the qualified teams the technical team had confirmed', () => {
    expect(plan.qualifiedTeams).toEqual([{ groupId: 'group-a', teamId: 'team-a', position: 1 }]);
  });

  it('restores the photos in their album, order and date, signed by the chosen user', () => {
    expect(plan.photos).toEqual([
      {
        id: 'photo-1',
        subEventId: 'new-futsal',
        storageKey: 'sub-events/futsal/photo-1.webp',
        sortOrder: 4,
        uploadedById: 'admin-id',
        createdAt: new Date('2026-12-11T10:00:00.000Z'),
      },
    ]);
  });

  it('restores no photo when no user was chosen as their author', () => {
    expect(buildRestorePlan(snapshot, contextWith(null)).photos).toEqual([]);
  });
});
