import { mergeLoadedItems } from '@/lib/pagination/load-more';
import type { GalleryPage } from '../types';

type FetchPage = (offset: number) => Promise<GalleryPage | null>;

export async function collectUntilFound(
  page: GalleryPage,
  photoId: string | null,
  fetchPage: FetchPage,
): Promise<GalleryPage> {
  const isFound = photoId === null || page.items.some((image) => image.id === photoId);
  if (isFound || page.nextOffset === null) {
    return page;
  }
  const next = await fetchPage(page.nextOffset);
  return next ? collectUntilFound(mergeLoadedItems(page, next), photoId, fetchPage) : page;
}
