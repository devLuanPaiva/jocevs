import { BadRequestException, ConflictException } from '@nestjs/common';
import type { MatchFixtureService } from '../../match/services/match-fixture.service';
import type { MatchService } from '../../match/services/match.service';
import type { TeamService } from '../../team/services/team.service';
import { MatchImportExistingService } from './match-import-existing.service';
import type { ImportMatchesDto } from '../dto/import-matches.dto';
import type { MatchImportRepository } from '../repository/match-import.repository';
import { MatchImportService } from './match-import.service';

const CATEGORY_ID = '00000000-0000-4000-8000-000000000005';
const TEAMS = [
  { id: 'one', groupId: 'group-a' },
  { id: 'two', groupId: 'group-a' },
  { id: 'three', groupId: 'group-a' },
];

function input(...pairs: [string, string][]): ImportMatchesDto {
  return {
    rows: pairs.map(([teamAId, teamBId]) => ({
      categoryId: CATEGORY_ID,
      teamAId,
      teamBId,
      scheduledAt: '2026-12-05T08:00:00-03:00',
    })),
  };
}

function createFixture(): {
  service: MatchImportService;
  saveAll: jest.Mock;
  listMatches: jest.Mock;
} {
  const saveAll = jest.fn().mockImplementation((records: unknown[]) => records.length);
  const listMatches = jest.fn().mockResolvedValue([]);
  const service = new MatchImportService(
    { saveAll } as unknown as MatchImportRepository,
    new MatchImportExistingService(
      { listByCategory: listMatches } as unknown as MatchService,
      { listByCategory: jest.fn().mockResolvedValue(TEAMS) } as unknown as TeamService,
    ),
    {
      assignSlugs: jest
        .fn()
        .mockImplementation((_id: string, fixtures: object[]) =>
          fixtures.map((fixture, index) => ({ ...fixture, slug: `match-${index}` })),
        ),
    } as unknown as MatchFixtureService,
  );
  return { service, saveAll, listMatches };
}

describe('MatchImportService', () => {
  it('saves every match at once as a group-stage match and returns the count', async () => {
    const { service, saveAll } = createFixture();

    await expect(service.importMatches(input(['one', 'two'], ['one', 'three']))).resolves.toEqual({
      matchesCreated: 2,
    });
    expect(saveAll).toHaveBeenCalledTimes(1);
    expect(saveAll.mock.calls).toMatchObject([
      [[{ stage: 'GROUP', groupId: 'group-a', slug: 'match-0' }, { slug: 'match-1' }]],
    ]);
  });

  it('refuses a team that is not in the category, pointing at the row, and saves nothing', async () => {
    const { service, saveAll } = createFixture();

    const failure = service.importMatches(input(['one', 'two'], ['one', 'stranger']));

    await expect(failure).rejects.toBeInstanceOf(BadRequestException);
    await expect(failure).rejects.toMatchObject({
      response: {
        code: 'TEAM_NOT_IN_CATEGORY',
        detail: 'Linha 2: O time informado é de outra categoria.',
        field: 'rows.1.teamBId',
      },
    });
    expect(saveAll).not.toHaveBeenCalled();
  });

  it('refuses a pairing that already has a match in the group', async () => {
    const { service, saveAll, listMatches } = createFixture();
    listMatches.mockResolvedValue([{ groupId: 'group-a', teamAId: 'two', teamBId: 'one' }]);

    await expect(service.importMatches(input(['one', 'two']))).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(saveAll).not.toHaveBeenCalled();
  });
});
