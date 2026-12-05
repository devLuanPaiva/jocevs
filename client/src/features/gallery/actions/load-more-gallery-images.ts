'use server';

import { getGalleryPage } from '../services/get-gallery';
import type { GalleryPage } from '../types';

export async function loadMoreGalleryImagesAction(
  subEventId: string,
  offset: number,
): Promise<GalleryPage | null> {
  return getGalleryPage(subEventId, offset);
}
