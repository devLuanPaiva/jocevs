export interface PhotoPosition {
  id: string;
  sortOrder: number;
}

export function isPermutationOf(orderedIds: string[], photoIds: string[]): boolean {
  const unique = new Set(orderedIds);
  return (
    unique.size === orderedIds.length &&
    orderedIds.length === photoIds.length &&
    photoIds.every((id) => unique.has(id))
  );
}

export function assignSortOrders(
  orderedIds: string[],
  currentSortOrders: number[],
): PhotoPosition[] {
  const ascending = [...currentSortOrders].sort((first, second) => first - second);
  return orderedIds.map((id, index) => ({ id, sortOrder: ascending[index] ?? index }));
}
