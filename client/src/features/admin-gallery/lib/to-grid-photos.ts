import { resolvePhotoUrl } from '@/features/games/lib/photo-url';
import type { LoadedItems } from '@/lib/pagination/load-more';
import type { GridPhoto, SubEventPhoto } from '../types';

export function toGridPage({
  items,
  total,
  nextOffset,
}: LoadedItems<SubEventPhoto>): LoadedItems<GridPhoto> {
  const photos = items.flatMap(({ id, photoKey }) => {
    const url = resolvePhotoUrl(photoKey, 'thumb');
    return url ? [{ id, url }] : [];
  });
  return { items: photos, total, nextOffset };
}
