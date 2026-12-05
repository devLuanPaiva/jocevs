import type { SubEvent } from '@/features/schedule/types';
import { orNotFound } from '@/lib/api/missing-resource';
import { fetchApiCountedPage, fetchApiPage, fetchApiResult } from '@/lib/api/server-fetch';
import { nextOffsetOf, type LoadedItems } from '@/lib/pagination/load-more';
import { PHOTOS_PER_PAGE } from '@/features/gallery/lib/photos-per-page';
import { subEventPhotosApiPath } from '../lib/photos-api-path';
import type { SubEventPhoto } from '../types';

const MAX_GALLERY_PHOTOS = 500;

export function getSubEvent(subEventId: string): Promise<SubEvent> {
  return orNotFound(fetchApiResult<SubEvent>(`/sub-events/${encodeURIComponent(subEventId)}`));
}

export function getSubEventPhotos(subEventId: string): Promise<SubEventPhoto[]> {
  return orNotFound(
    fetchApiPage<SubEventPhoto>(`${subEventPhotosApiPath(subEventId)}?limit=${MAX_GALLERY_PHOTOS}`),
  );
}

export async function getSubEventPhotoPage(
  subEventId: string,
  offset: number,
): Promise<LoadedItems<SubEventPhoto>> {
  const { items, count } = await fetchApiCountedPage<SubEventPhoto>(
    `${subEventPhotosApiPath(subEventId)}?offset=${offset}&limit=${PHOTOS_PER_PAGE}`,
  );
  return { items, total: count, nextOffset: nextOffsetOf(offset, items.length, count) };
}
