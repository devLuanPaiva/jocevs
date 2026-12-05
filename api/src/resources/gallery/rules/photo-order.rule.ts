export interface PhotoPosition {
  id: string;
  sortOrder: number;
}

export function isCompleteOrder(orderedIds: string[], galleryPhotoIds: string[]): boolean {
  const unique = new Set(orderedIds);
  return (
    unique.size === orderedIds.length &&
    orderedIds.length === galleryPhotoIds.length &&
    galleryPhotoIds.every((id) => unique.has(id))
  );
}

export function assignSortOrders(
  orderedIds: string[],
  currentSortOrders: number[],
): PhotoPosition[] {
  const ascending = [...currentSortOrders].sort((first, second) => first - second);
  return orderedIds.map((id, index) => ({ id, sortOrder: ascending[index] ?? index }));
}
