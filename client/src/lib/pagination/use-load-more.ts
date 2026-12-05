import { useState } from 'react';
import { mergeLoadedItems, withItems, type LoadedItems } from './load-more';

type LoadPage<T> = (offset: number) => Promise<LoadedItems<T> | null>;

export interface LoadMore<T> {
  items: T[];
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  hasFailed: boolean;
  loadMore: () => void;
  update: (change: (items: T[]) => T[]) => void;
}

export function useLoadMore<T extends { id: string }>(
  initial: LoadedItems<T>,
  loadPage: LoadPage<T>,
): LoadMore<T> {
  const [loaded, setLoaded] = useState(initial);
  const [isLoading, setIsLoading] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [serverTotal, setServerTotal] = useState(initial.total);

  if (initial.total !== serverTotal) {
    setServerTotal(initial.total);
    if (initial.total > serverTotal) {
      setLoaded(initial);
    }
  }

  const receive = (next: LoadedItems<T> | null): void => {
    if (next) {
      setLoaded((current) => mergeLoadedItems(current, next));
    }
    setHasFailed(next === null);
  };

  const loadMore = (): void => {
    if (loaded.nextOffset === null || isLoading) {
      return;
    }
    setIsLoading(true);
    setHasFailed(false);
    void loadPage(loaded.nextOffset)
      .then(receive)
      .catch(() => setHasFailed(true))
      .finally(() => setIsLoading(false));
  };

  const update = (change: (items: T[]) => T[]): void => {
    setLoaded((current) => withItems(current, change(current.items)));
  };

  return {
    items: loaded.items,
    total: loaded.total,
    hasMore: loaded.nextOffset !== null,
    isLoading,
    hasFailed,
    loadMore,
    update,
  };
}
