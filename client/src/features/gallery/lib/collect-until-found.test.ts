import { describe, expect, it, vi } from 'vitest';
import type { GalleryImage, GalleryPage } from '../types';
import { collectUntilFound } from './collect-until-found';

function image(id: string): GalleryImage {
  return { id, storageKey: `key-${id}`, thumbUrl: `thumb-${id}`, largeUrl: `large-${id}` };
}

function page(ids: string[], nextOffset: number | null): GalleryPage {
  return { items: ids.map(image), total: 6, nextOffset };
}

const PAGES: Record<number, GalleryPage> = {
  2: page(['c', 'd'], 4),
  4: page(['e', 'f'], null),
};

const idsOf = (result: GalleryPage): string[] => result.items.map(({ id }) => id);

describe('collectUntilFound', () => {
  it('does not fetch anything when there is no shared photo', async () => {
    const fetchPage = vi.fn();

    const result = await collectUntilFound(page(['a', 'b'], 2), null, fetchPage);

    expect(idsOf(result)).toEqual(['a', 'b']);
    expect(fetchPage).not.toHaveBeenCalled();
  });

  it('does not fetch anything when the shared photo is on the first page', async () => {
    const fetchPage = vi.fn();

    await collectUntilFound(page(['a', 'b'], 2), 'b', fetchPage);

    expect(fetchPage).not.toHaveBeenCalled();
  });

  it('keeps loading pages until the shared photo shows up, and stops there', async () => {
    const fetchPage = vi.fn((offset: number) => Promise.resolve(PAGES[offset] ?? null));

    const result = await collectUntilFound(page(['a', 'b'], 2), 'd', fetchPage);

    expect(idsOf(result)).toEqual(['a', 'b', 'c', 'd']);
    expect(result.nextOffset).toBe(4);
    expect(fetchPage).toHaveBeenCalledTimes(1);
  });

  it('gives up at the end of the gallery when the photo does not exist', async () => {
    const fetchPage = vi.fn((offset: number) => Promise.resolve(PAGES[offset] ?? null));

    const result = await collectUntilFound(page(['a', 'b'], 2), 'missing', fetchPage);

    expect(idsOf(result)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(result.nextOffset).toBeNull();
  });

  it('keeps what it already has when a page fails to load', async () => {
    const result = await collectUntilFound(page(['a', 'b'], 2), 'e', () => Promise.resolve(null));

    expect(idsOf(result)).toEqual(['a', 'b']);
    expect(result.nextOffset).toBe(2);
  });
});
