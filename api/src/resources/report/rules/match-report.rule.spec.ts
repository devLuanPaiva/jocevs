import { CourtLocation } from '../../match/enums/court-location.enum';
import { MatchResultType, MatchRound, MatchStatus } from '../../match/enums/match.enums';
import {
  buildMatchSections,
  scoreLabel,
  type MatchReportEntry,
  type ReportMatch,
} from './match-report.rule';

const TEAM_A = 'team-a';
const TEAM_B = 'team-b';

function reportMatch(overrides: Partial<ReportMatch> = {}): ReportMatch {
  return {
    scheduledAt: new Date('2026-12-12T22:00:00Z'),
    location: CourtLocation.GYMNASIUM,
    round: null,
    status: MatchStatus.FINALIZED,
    resultType: MatchResultType.PLAYED,
    scoreA: 3,
    scoreB: 1,
    penaltiesA: null,
    penaltiesB: null,
    winnerId: TEAM_A,
    teamAId: TEAM_A,
    ...overrides,
  };
}

function entry(scheduledAt: string, teamAName: string): MatchReportEntry {
  return {
    match: reportMatch({ scheduledAt: new Date(scheduledAt) }),
    modalityLabel: 'Futsal',
    categoryLabel: 'Sub 15 Masculino',
    groupName: 'A',
    teamAName,
    teamBName: 'Visitante',
  };
}

describe('scoreLabel', () => {
  it.each([
    {
      scenario: 'a match not played yet',
      overrides: { status: MatchStatus.SCHEDULED },
      expected: 'x',
    },
    { scenario: 'a played match', overrides: {}, expected: '3 x 1' },
    {
      scenario: 'a knockout decided on penalties',
      overrides: { scoreA: 1, scoreB: 1, penaltiesA: 4, penaltiesB: 3 },
      expected: '1 x 1 (4 x 3 pên.)',
    },
    {
      scenario: 'a walkover won by team A',
      overrides: { resultType: MatchResultType.WALKOVER, scoreA: null, scoreB: null },
      expected: 'W x O',
    },
    {
      scenario: 'a walkover won by team B',
      overrides: { resultType: MatchResultType.WALKOVER, winnerId: TEAM_B },
      expected: 'O x W',
    },
    {
      scenario: 'a walkover of both teams',
      overrides: { resultType: MatchResultType.DOUBLE_WALKOVER, winnerId: null },
      expected: 'W.O. duplo',
    },
  ])('shows $scenario as "$expected"', ({ overrides, expected }) => {
    expect(scoreLabel(reportMatch(overrides))).toBe(expected);
  });
});

describe('buildMatchSections', () => {
  it('splits the matches by local day, in kickoff order, even late at night', () => {
    const sections = buildMatchSections([
      entry('2026-12-13T01:30:00Z', 'Late game'),
      entry('2026-12-13T12:00:00Z', 'Next day'),
      entry('2026-12-12T20:00:00Z', 'Early game'),
    ]);

    expect(sections.map((section) => section.heading)).toEqual([
      'Sábado, 12 de dezembro de 2026',
      'Domingo, 13 de dezembro de 2026',
    ]);
    expect(sections[0]?.tables[0]?.rows.map((row) => [row[0], row[5]])).toEqual([
      ['17:00', 'Early game'],
      ['22:30', 'Late game'],
    ]);
  });

  it('names the knockout round and the group of each match', () => {
    const knockout = { ...entry('2026-12-12T20:00:00Z', 'A'), groupName: undefined };
    knockout.match = reportMatch({ round: MatchRound.SEMI_FINAL });

    const [section] = buildMatchSections([entry('2026-12-12T19:00:00Z', 'B'), knockout]);

    expect(section?.tables[0]?.rows.map((row) => row[4])).toEqual(['Grupo A', 'Semifinal']);
  });
});
