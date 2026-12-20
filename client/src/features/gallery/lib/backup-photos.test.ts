import { describe, expect, it } from 'vitest';
import type { GalleryPhoto } from '../types';
import { photoPageOf } from './backup-photos';

function photoOf(id: string, subEventId: string): GalleryPhoto {
  return { id, subEventId, photoKey: `${id}.webp`, sortOrder: 0 };
}

const photos = [
  photoOf('f1', 'futsal'),
  photoOf('h1', 'handball'),
  photoOf('f2', 'futsal'),
  photoOf('f3', 'futsal'),
];

describe('photoPageOf', () => {
  it.each([
    { window: { offset: 0, limit: 2 }, expected: ['f1', 'f2'] },
    { window: { offset: 2, limit: 2 }, expected: ['f3'] },
    { window: { offset: 9, limit: 2 }, expected: [] },
  ])('slices only the album of the sub-event ($window)', ({ window, expected }) => {
    const page = photoPageOf(photos, 'futsal', window);

    expect(page.items.map((photo) => photo.id)).toEqual(expected);
    expect(page.count).toBe(3);
  });
});
