import { describe, expect, it } from 'vitest';
import { mergeLoadedItems, nextOffsetOf, withItems, type LoadedItems } from './load-more';

function loaded(
  ids: string[],
  total: number,
  nextOffset: number | null,
): LoadedItems<{ id: string }> {
  return { items: ids.map((id) => ({ id })), total, nextOffset };
}

describe('nextOffsetOf', () => {
  it.each([
    {
      name: 'points to the first item not loaded yet',
      offset: 0,
      received: 100,
      total: 250,
      expected: 100,
    },
    {
      name: 'follows the items received, not the page size',
      offset: 100,
      received: 90,
      total: 250,
      expected: 190,
    },
    {
      name: 'stops when the last page was loaded',
      offset: 200,
      received: 50,
      total: 250,
      expected: null,
    },
    {
      name: 'stops when the total is exactly what was loaded',
      offset: 0,
      received: 100,
      total: 100,
      expected: null,
    },
    {
      name: 'stops on an empty page even if the total says there is more',
      offset: 100,
      received: 0,
      total: 250,
      expected: null,
    },
  ])('$name', ({ offset, received, total, expected }) => {
    expect(nextOffsetOf(offset, received, total)).toBe(expected);
  });
});

describe('mergeLoadedItems', () => {
  it('appends the new page and takes the new total and next offset', () => {
    const merged = mergeLoadedItems(loaded(['a', 'b'], 4, 2), loaded(['c', 'd'], 4, null));

    expect(merged).toEqual(loaded(['a', 'b', 'c', 'd'], 4, null));
  });

  it('drops items that were already loaded when the list shifted meanwhile', () => {
    const merged = mergeLoadedItems(loaded(['a', 'b'], 3, 2), loaded(['b', 'c'], 3, null));

    expect(merged.items.map(({ id }) => id)).toEqual(['a', 'b', 'c']);
  });
});

describe('withItems', () => {
  it('keeps the offset and the total when the photos only changed places', () => {
    const current = loaded(['a', 'b'], 5, 2);

    expect(withItems(current, [{ id: 'b' }, { id: 'a' }])).toEqual({
      items: [{ id: 'b' }, { id: 'a' }],
      total: 5,
      nextOffset: 2,
    });
  });

  it('moves the next offset back when a loaded photo is removed, so no photo is skipped', () => {
    const current = loaded(['a', 'b'], 5, 2);

    expect(withItems(current, [{ id: 'b' }])).toEqual({
      items: [{ id: 'b' }],
      total: 4,
      nextOffset: 1,
    });
  });

  it('still has the photos that were not loaded after a loaded photo is removed', () => {
    const current = loaded(['a', 'b'], 3, 2);

    expect(withItems(current, [{ id: 'b' }])).toMatchObject({ total: 2, nextOffset: 1 });
  });

  it('stays without a next offset when everything was already loaded', () => {
    const current = loaded(['a', 'b'], 2, null);

    expect(withItems(current, [{ id: 'a' }]).nextOffset).toBeNull();
  });
});
