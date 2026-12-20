import { describe, expect, it } from 'vitest';
import { selectionStateOf, toggleSelection } from './report-selection';

const FUTSAL = ['futsal-sub-15', 'futsal-adult'];

describe('selectionStateOf', () => {
  it.each([
    { selected: [], expected: 'none' },
    { selected: ['futsal-adult'], expected: 'some' },
    { selected: ['handball-sub-17', ...FUTSAL], expected: 'all' },
  ])('reads $selected as $expected', ({ selected, expected }) => {
    expect(selectionStateOf(selected, FUTSAL)).toBe(expected);
  });
});

describe('toggleSelection', () => {
  it('adds every category of a modality without repeating the ones already chosen', () => {
    expect(toggleSelection(['futsal-adult', 'handball-sub-17'], FUTSAL, true).sort()).toEqual([
      'futsal-adult',
      'futsal-sub-15',
      'handball-sub-17',
    ]);
  });

  it('removes a modality and keeps the categories of the others', () => {
    expect(toggleSelection(['futsal-adult', 'handball-sub-17'], FUTSAL, false)).toEqual([
      'handball-sub-17',
    ]);
  });
});
