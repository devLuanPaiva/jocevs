import { describe, expect, it } from 'vitest';
import { sortByIds } from './sort-by-ids';

const idsOf = (items: { id: string }[]): string[] => items.map(({ id }) => id);

describe('sortByIds', () => {
  const photos = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  it('puts the photos in the order of the ids', () => {
    expect(idsOf(sortByIds(photos, ['c', 'a', 'b']))).toEqual(['c', 'a', 'b']);
  });

  it('leaves the photos that are not in the list after the ones that are, in their own order', () => {
    expect(idsOf(sortByIds(photos, ['b']))).toEqual(['b', 'a', 'c']);
  });

  it('does not change the list it received', () => {
    sortByIds(photos, ['c', 'b', 'a']);

    expect(idsOf(photos)).toEqual(['a', 'b', 'c']);
  });
});
