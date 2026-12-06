import { describe, expect, it } from 'vitest';
import { EMPTY_MATCH_VALUES, type MatchFormValues } from '../types';
import { toCreateMatchPayload, toUpdateMatchPayload } from './parse-match-form';

const GROUP_MATCH: MatchFormValues = {
  ...EMPTY_MATCH_VALUES,
  groupId: 'group-a',
  round: 'FINAL',
  teamAId: 'team-1',
  teamBId: 'team-2',
  date: '2026-12-18',
  time: '20:00',
  location: 'GYMNASIUM',
};

describe('toCreateMatchPayload', () => {
  it('sends only the group on a group-stage match, even if a round was left in the form', () => {
    const payload = toCreateMatchPayload(GROUP_MATCH);

    expect(payload).toEqual({
      stage: 'GROUP',
      groupId: 'group-a',
      scheduledAt: '2026-12-18T20:00:00-03:00',
      teamAId: 'team-1',
      teamBId: 'team-2',
      location: 'GYMNASIUM',
    });
  });

  it('sends only the round on a knockout match, even if a group was left in the form', () => {
    const payload = toCreateMatchPayload({ ...GROUP_MATCH, stage: 'KNOCKOUT' });

    expect(payload.round).toBe('FINAL');
    expect(payload).not.toHaveProperty('groupId');
  });

  it('omits the location when it is blank', () => {
    expect(toCreateMatchPayload({ ...GROUP_MATCH, location: '' })).not.toHaveProperty('location');
  });
});

describe('toUpdateMatchPayload', () => {
  it('sends nothing when no field changed', () => {
    expect(toUpdateMatchPayload(GROUP_MATCH, GROUP_MATCH, true)).toEqual({});
  });

  it('sends only the fields that changed', () => {
    const changed = { ...GROUP_MATCH, time: '21:30' };

    expect(toUpdateMatchPayload(changed, GROUP_MATCH, true)).toEqual({
      scheduledAt: '2026-12-18T21:30:00-03:00',
    });
  });

  it('keeps the teams out of the change when the match is already finalized', () => {
    const changed = { ...GROUP_MATCH, teamAId: 'team-9', location: 'SQUARE_1' } as const;

    expect(toUpdateMatchPayload(changed, GROUP_MATCH, false)).toEqual({ location: 'SQUARE_1' });
  });

  it('sends a null location so the API clears it', () => {
    const cleared = { ...GROUP_MATCH, location: '' } as const;

    expect(toUpdateMatchPayload(cleared, GROUP_MATCH, true)).toEqual({ location: null });
  });

  it('sends only the team that was swapped while the match is still scheduled', () => {
    const changed = { ...GROUP_MATCH, teamBId: 'team-9' };

    expect(toUpdateMatchPayload(changed, GROUP_MATCH, true)).toEqual({ teamBId: 'team-9' });
  });
});
