import { cache } from 'react';
import { fetchApiCountedPage, type CountedPage } from '@/lib/api/server-fetch';
import { readBackup, readsFromBackup } from '@/lib/backup/read-backup';
import { nextOffsetOf } from '@/lib/pagination/load-more';
import { photoPageOf, type PhotoWindow } from '../lib/backup-photos';
import { collectUntilFound } from '../lib/collect-until-found';
import { toGalleryImages } from '../lib/gallery-images';
import { PHOTOS_PER_PAGE } from '../lib/photos-per-page';
import type { GalleryPage, GalleryPhoto, GallerySummary } from '../types';

const EMPTY_SUMMARY: GallerySummary = { photoCount: 0, coverPhotoKey: null };
const EMPTY_PAGE: GalleryPage = { items: [], total: 0, nextOffset: null };

function photosPath(subEventId: string): string {
  return `/sub-events/${encodeURIComponent(subEventId)}/photos`;
}

async function loadPhotoPage(
  subEventId: string,
  window: PhotoWindow,
): Promise<CountedPage<GalleryPhoto>> {
  if (readsFromBackup()) {
    return photoPageOf(await readBackup<GalleryPhoto>('galleries'), subEventId, window);
  }
  return fetchApiCountedPage<GalleryPhoto>(
    `${photosPath(subEventId)}?offset=${window.offset}&limit=${window.limit}`,
  );
}

export async function getGalleryPage(
  subEventId: string,
  offset: number,
): Promise<GalleryPage | null> {
  try {
    const { items, count } = await loadPhotoPage(subEventId, { offset, limit: PHOTOS_PER_PAGE });
    return {
      items: toGalleryImages(items),
      total: count,
      nextOffset: nextOffsetOf(offset, items.length, count),
    };
  } catch {
    return null;
  }
}

export const getGalleryThrough = cache(
  async (subEventId: string, photoId: string | null): Promise<GalleryPage> => {
    const firstPage = await getGalleryPage(subEventId, 0);
    return firstPage
      ? collectUntilFound(firstPage, photoId, (offset) => getGalleryPage(subEventId, offset))
      : EMPTY_PAGE;
  },
);

export async function getGallerySummary(subEventId: string): Promise<GallerySummary> {
  try {
    const { items, count } = await loadPhotoPage(subEventId, { offset: 0, limit: 1 });
    return { photoCount: count, coverPhotoKey: items[0]?.photoKey ?? null };
  } catch {
    return EMPTY_SUMMARY;
  }
}
