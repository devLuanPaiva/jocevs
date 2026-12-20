import type { GroupStandingsResponseDto } from '../../standing/dto/standing-response.dto';
import { buildStandingSections } from './standing-report.rule';

function standingRow(
  overrides: Partial<GroupStandingsResponseDto['rows'][number]>,
): GroupStandingsResponseDto['rows'][number] {
  return {
    position: 1,
    teamId: 'team',
    teamName: 'Centro',
    played: 3,
    wins: 2,
    draws: 1,
    losses: 0,
    goalsFor: 9,
    goalsAgainst: 4,
    goalDifference: 5,
    points: 7,
    walkoverLosses: 0,
    tied: false,
    qualifiedPosition: null,
    ...overrides,
  };
}

describe('buildStandingSections', () => {
  it('writes each group as a table with signed goal difference and qualified teams', () => {
    const [section] = buildStandingSections([
      {
        heading: 'Futsal · Sub 15 Masculino',
        groups: [
          {
            groupId: 'group-a',
            groupName: 'A',
            rows: [
              standingRow({ qualifiedPosition: 1 }),
              standingRow({ position: 2, teamName: 'Alto', goalDifference: -5, points: 0 }),
            ],
          },
        ],
      },
    ]);

    expect(section?.tables[0]?.caption).toBe('Grupo A');
    expect(section?.tables[0]?.rows).toEqual([
      ['1º', 'Centro', '7', '3', '2', '1', '0', '9', '4', '+5', 'Classificado'],
      ['2º', 'Alto', '0', '3', '2', '1', '0', '9', '4', '-5', ''],
    ]);
  });

  it('keeps a category without groups with a note instead of tables', () => {
    const [section] = buildStandingSections([
      { heading: 'Handebol · Adulto Feminino', groups: [] },
    ]);

    expect(section?.tables).toEqual([]);
    expect(section?.emptyNote).toBe('Nenhum grupo cadastrado nesta categoria.');
  });
});
