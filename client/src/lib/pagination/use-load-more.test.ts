import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { LoadedItems } from './load-more';
import { useLoadMore } from './use-load-more';

interface Photo {
  id: string;
}

function photos(ids: string[], total: number, nextOffset: number | null): LoadedItems<Photo> {
  return { items: ids.map((id) => ({ id })), total, nextOffset };
}

const FIRST_PAGE = photos(['a', 'b'], 4, 2);
const LAST_PAGE = photos(['c', 'd'], 4, null);
const idsOf = (items: Photo[]): string[] => items.map(({ id }) => id);

describe('useLoadMore', () => {
  it('asks for the next offset and appends what comes back', async () => {
    const loadPage = vi.fn().mockResolvedValue(LAST_PAGE);
    const { result } = renderHook(() => useLoadMore(FIRST_PAGE, loadPage));

    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(loadPage).toHaveBeenCalledWith(2);
    expect(idsOf(result.current.items)).toEqual(['a', 'b', 'c', 'd']);
    expect(result.current.hasMore).toBe(false);
  });

  it('does not ask again while a page is still coming', async () => {
    const pending: { resolve: (page: LoadedItems<Photo>) => void } = { resolve: () => undefined };
    const loadPage = vi.fn<(offset: number) => Promise<LoadedItems<Photo>>>(
      () =>
        new Promise((resolve) => {
          pending.resolve = resolve;
        }),
    );
    const { result } = renderHook(() => useLoadMore(FIRST_PAGE, loadPage));

    act(() => result.current.loadMore());
    act(() => result.current.loadMore());
    expect(result.current.isLoading).toBe(true);
    expect(loadPage).toHaveBeenCalledTimes(1);

    act(() => pending.resolve(LAST_PAGE));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
  });

  it.each([
    { name: 'the page is refused', loadPage: () => Promise.resolve(null) },
    { name: 'the request breaks', loadPage: () => Promise.reject(new Error('offline')) },
  ])('keeps what was loaded and lets the user try again when $name', async ({ loadPage }) => {
    const { result } = renderHook(() => useLoadMore(FIRST_PAGE, loadPage));

    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.hasFailed).toBe(true));

    expect(idsOf(result.current.items)).toEqual(['a', 'b']);
    expect(result.current.hasMore).toBe(true);
  });

  it('clears the failure when the next try works', async () => {
    const loadPage = vi.fn().mockResolvedValueOnce(null).mockResolvedValue(LAST_PAGE);
    const { result } = renderHook(() => useLoadMore(FIRST_PAGE, loadPage));

    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.hasFailed).toBe(true));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.hasMore).toBe(false));

    expect(result.current.hasFailed).toBe(false);
  });

  it('lowers the total when a loaded photo is removed', () => {
    const { result } = renderHook(() => useLoadMore(FIRST_PAGE, vi.fn()));

    act(() => result.current.update((items) => items.filter(({ id }) => id !== 'a')));

    expect(idsOf(result.current.items)).toEqual(['b']);
    expect(result.current.total).toBe(3);
  });

  it('asks for the photo after the last one on the screen once a loaded photo is removed', async () => {
    const loadPage = vi.fn().mockResolvedValue(LAST_PAGE);
    const { result } = renderHook(() => useLoadMore(FIRST_PAGE, loadPage));
    act(() => result.current.update((items) => items.filter(({ id }) => id !== 'a')));

    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(loadPage).toHaveBeenCalledWith(1);
  });

  it('starts over when the server reports more photos than were loaded', () => {
    const { result, rerender } = renderHook(({ initial }) => useLoadMore(initial, vi.fn()), {
      initialProps: { initial: FIRST_PAGE },
    });

    rerender({ initial: photos(['a', 'b', 'x'], 5, 3) });

    expect(result.current.total).toBe(5);
    expect(idsOf(result.current.items)).toEqual(['a', 'b', 'x']);
  });

  it('keeps its own list when the server reports the same or fewer photos', () => {
    const { result, rerender } = renderHook(({ initial }) => useLoadMore(initial, vi.fn()), {
      initialProps: { initial: FIRST_PAGE },
    });
    act(() => result.current.update((items) => items.filter(({ id }) => id !== 'a')));

    rerender({ initial: photos(['b'], 3, 1) });

    expect(idsOf(result.current.items)).toEqual(['b']);
  });
});
