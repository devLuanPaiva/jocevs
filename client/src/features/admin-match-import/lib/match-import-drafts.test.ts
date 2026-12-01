import { describe, expect, it } from 'vitest';
import type { MatchDraft } from '../types';
import {
  groupDraftsByCategory,
  removeDraft,
  toImportPayload,
  updateDraft,
} from './match-import-drafts';

function draft(overrides: Partial<MatchDraft> = {}): MatchDraft {
  return {
    key: 'row-0',
    categoryId: 'cadete',
    sport: 'HANDBALL',
    categoryName: 'Cadete',
    csvGroup: 'A',
    csvTeamA: 'one',
    csvTeamB: 'two',
    teamAId: 'one',
    teamBId: 'two',
    date: '2026-12-05',
    time: '08:40',
    location: 'GYMNASIUM',
    ...overrides,
  };
}

describe('editing the list', () => {
  it('changes only the chosen row', () => {
    const result = updateDraft([draft(), draft({ key: 'row-1' })], 'row-1', {
      field: 'teamBId',
      value: 'three',
    });

    expect(result.map((item) => item.teamBId)).toEqual(['two', 'three']);
  });

  it('removes the row by key', () => {
    expect(
      removeDraft([draft(), draft({ key: 'row-1' })], 'row-0').map((item) => item.key),
    ).toEqual(['row-1']);
  });
});

describe('toImportPayload', () => {
  it('sends the time as Fortaleza time and leaves out an empty location', () => {
    const [row] = toImportPayload([draft({ location: '' })]);

    expect(row).toEqual({
      categoryId: 'cadete',
      teamAId: 'one',
      teamBId: 'two',
      scheduledAt: '2026-12-05T08:40:00-03:00',
    });
  });

  it('never sends a row whose category was not found', () => {
    expect(toImportPayload([draft({ categoryId: null })])).toEqual([]);
  });
});

describe('groupDraftsByCategory', () => {
  it('groups by category keeping the file order', () => {
    const sections = groupDraftsByCategory([
      draft(),
      draft({ key: 'row-1', sport: 'FUTSAL', categoryName: 'Sub-13' }),
      draft({ key: 'row-2' }),
    ]);

    expect(sections.map((section) => [section.title, section.drafts.length])).toEqual([
      ['Handebol · Cadete', 2],
      ['Futsal · Sub-13', 1],
    ]);
  });
});
