import type { CategoryService } from '../../category/services/category.service';
import type { StandingService } from '../../standing/services/standing.service';
import type { SubEventService } from '../../sub-event/services/sub-event.service';
import type { TeamService } from '../../team/services/team.service';
import { EditionScopeLoader } from './edition-scope.loader';
import { TeamBackupLoader } from './team-backup.loader';

const EDITION_ID = '7f1c2a90-3b4d-4e5f-8a6b-1c2d3e4f5a6b';

const standingRow = { teamId: 'team-1', position: 1, points: 3, qualifiedPosition: null };

function createLoader(subEventIds: string[]): TeamBackupLoader {
  const scope = new EditionScopeLoader(
    {
      listByEdition: jest.fn().mockResolvedValue(subEventIds.map((id) => ({ id }))),
    } as unknown as SubEventService,
    {
      listBySubEvents: jest.fn().mockResolvedValue([{ id: 'sub-13' }, { id: 'sub-15' }]),
    } as unknown as CategoryService,
  );
  const listByCategory = jest.fn((categoryId: string) =>
    Promise.resolve([
      { groupId: `group-of-${categoryId}`, groupName: 'Grupo A', rows: [standingRow] },
    ]),
  );
  return new TeamBackupLoader(
    scope,
    { listByCategories: jest.fn().mockResolvedValue([{ id: 'team-1' }]) } as unknown as TeamService,
    { listByCategory } as unknown as StandingService,
  );
}

describe('TeamBackupLoader', () => {
  it('saves each group with its category and standings, so the site can filter them offline', async () => {
    const groups = await createLoader(['futsal']).loadGroups(EDITION_ID);

    expect(groups).toEqual([
      { id: 'group-of-sub-13', categoryId: 'sub-13', name: 'Grupo A', rows: [standingRow] },
      { id: 'group-of-sub-15', categoryId: 'sub-15', name: 'Grupo A', rows: [standingRow] },
    ]);
  });

  it('saves no team for an edition without sub-events', async () => {
    await expect(createLoader([]).loadTeams(EDITION_ID)).resolves.toEqual([]);
  });
});
