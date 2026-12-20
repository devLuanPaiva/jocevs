import type { CountedPage } from '@/lib/api/server-fetch';
import type { GalleryPhoto } from '../types';

export interface PhotoWindow {
  offset: number;
  limit: number;
}

export function photoPageOf(
  photos: GalleryPhoto[],
  subEventId: string,
  window: PhotoWindow,
): CountedPage<GalleryPhoto> {
  const album = photos.filter((photo) => photo.subEventId === subEventId);
  return {
    items: album.slice(window.offset, window.offset + window.limit),
    count: album.length,
  };
}
