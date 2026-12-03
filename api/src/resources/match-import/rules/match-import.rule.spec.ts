import { CourtLocation } from '../../match/enums/court-location.enum';
import {
  groupPairingKey,
  planMatchImport,
  type ExistingMatchCategory,
  type ImportMatchRow,
} from './match-import.rule';

const CATEGORY = 'category-1';
const GROUP_A = 'group-a';
const GROUP_B = 'group-b';

const TEAMS = [
  { id: 'one', groupId: GROUP_A },
  { id: 'two', groupId: GROUP_A },
  { id: 'three', groupId: GROUP_A },
  { id: 'other-group', groupId: GROUP_B },
  { id: 'loose', groupId: null },
];

function existing(groupPairings: string[] = []): ExistingMatchCategory[] {
  return [{ categoryId: CATEGORY, teams: TEAMS, groupPairings }];
}

function row(teamAId: string, teamBId: string): ImportMatchRow {
  return {
    categoryId: CATEGORY,
    teamAId,
    teamBId,
    scheduledAt: '2026-12-05T08:00:00-03:00',
    location: CourtLocation.GYMNASIUM,
  };
}

describe('planMatchImport', () => {
  it('takes the group from the teams and keeps the schedule', () => {
    const { plan } = planMatchImport([row('one', 'two')], existing());

    expect(plan).toEqual([
      {
        categoryId: CATEGORY,
        groupId: GROUP_A,
        teamAId: 'one',
        teamBId: 'two',
        scheduledAt: '2026-12-05T08:00:00-03:00',
        location: CourtLocation.GYMNASIUM,
      },
    ]);
  });

  it.each([
    ['the same team on both sides', row('one', 'one'), ['SAME_TEAM', 'teamBId']],
    ['a team from another category', row('one', 'stranger'), ['TEAM_NOT_IN_CATEGORY', 'teamBId']],
    [
      'a first team from another category',
      row('stranger', 'one'),
      ['TEAM_NOT_IN_CATEGORY', 'teamAId'],
    ],
    ['a team without group', row('one', 'loose'), ['TEAM_WITHOUT_GROUP', 'teamBId']],
    ['teams of different groups', row('one', 'other-group'), ['TEAM_NOT_IN_GROUP', 'teamBId']],
  ])('refuses %s, pointing at the field', (_description, input, [code, field]) => {
    const { plan, problem } = planMatchImport([input], existing());

    expect(plan).toBeNull();
    expect(problem).toMatchObject({ code, field, row: 1 });
  });

  it('refuses a pairing that already exists in the group, in any order', () => {
    const taken = groupPairingKey(GROUP_A, 'one', 'two');

    const { problem } = planMatchImport([row('two', 'one')], existing([taken]));

    expect(problem).toMatchObject({ code: 'FIXTURE_DUPLICATED', row: 1 });
  });

  it('refuses a pairing repeated inside the file, reporting the second row', () => {
    const { problem } = planMatchImport(
      [row('one', 'two'), row('one', 'three'), row('two', 'one')],
      existing(),
    );

    expect(problem).toMatchObject({ code: 'FIXTURE_DUPLICATED', row: 3 });
  });

  it('does not change the pairings it received', () => {
    const received = existing();

    planMatchImport([row('one', 'two')], received);

    expect(received[0]?.groupPairings).toEqual([]);
  });

  it('stores no location when the row has none', () => {
    const { plan } = planMatchImport([{ ...row('one', 'two'), location: undefined }], existing());

    expect(plan?.[0]?.location).toBeNull();
  });
});
