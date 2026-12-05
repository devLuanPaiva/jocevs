import { cache } from 'react';
import { fetchApiCountedPage, fetchApiPage } from '@/lib/api/server-fetch';
import { nextOffsetOf } from '@/lib/pagination/load-more';
import { collectUntilFound } from '../lib/collect-until-found';
import { toGalleryImages } from '../lib/gallery-images';
import { PHOTOS_PER_PAGE } from '../lib/photos-per-page';
import type { GalleryImage, GalleryPage, GalleryPhoto, GallerySummary } from '../types';

const MAX_GALLERY_PHOTOS = 500;
const EMPTY_SUMMARY: GallerySummary = { photoCount: 0, coverPhotoKey: null };
const EMPTY_PAGE: GalleryPage = { items: [], total: 0, nextOffset: null };

function photosPath(subEventId: string): string {
  return `/sub-events/${encodeURIComponent(subEventId)}/photos`;
}

export const getSubEventImages = cache(async (subEventId: string): Promise<GalleryImage[]> => {
  try {
    const photos = await fetchApiPage<GalleryPhoto>(
      `${photosPath(subEventId)}?limit=${MAX_GALLERY_PHOTOS}`,
    );
    return toGalleryImages(photos);
  } catch {
    return [];
  }
});

export async function getGalleryPage(
  subEventId: string,
  offset: number,
): Promise<GalleryPage | null> {
  try {
    const { items, count } = await fetchApiCountedPage<GalleryPhoto>(
      `${photosPath(subEventId)}?offset=${offset}&limit=${PHOTOS_PER_PAGE}`,
    );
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
    const { items, count } = await fetchApiCountedPage<GalleryPhoto>(
      `${photosPath(subEventId)}?limit=1`,
    );
    return { photoCount: count, coverPhotoKey: items[0]?.photoKey ?? null };
  } catch {
    return EMPTY_SUMMARY;
  }
}
