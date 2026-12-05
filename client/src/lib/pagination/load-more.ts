export interface LoadedItems<T> {
  items: T[];
  total: number;
  nextOffset: number | null;
}

export function nextOffsetOf(offset: number, received: number, total: number): number | null {
  const loaded = offset + received;
  return received > 0 && loaded < total ? loaded : null;
}

export function mergeLoadedItems<T extends { id: string }>(
  current: LoadedItems<T>,
  next: LoadedItems<T>,
): LoadedItems<T> {
  const knownIds = new Set(current.items.map((item) => item.id));
  const freshItems = next.items.filter((item) => !knownIds.has(item.id));
  return {
    items: [...current.items, ...freshItems],
    total: next.total,
    nextOffset: next.nextOffset,
  };
}

export function withItems<T>(current: LoadedItems<T>, items: T[]): LoadedItems<T> {
  const removed = current.items.length - items.length;
  const nextOffset = current.nextOffset === null ? null : current.nextOffset - removed;
  return { items, total: current.total - removed, nextOffset };
}
