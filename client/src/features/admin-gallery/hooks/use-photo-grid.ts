import { useActionState } from 'react';
import { INITIAL_FORM_ERROR_STATE, type FormErrorState } from '@/lib/forms/form-errors';
import type { LoadedItems } from '@/lib/pagination/load-more';
import { useLoadMore, type LoadMore } from '@/lib/pagination/use-load-more';
import { sortByIds } from '../lib/sort-by-ids';
import type { GridPhoto } from '../types';

interface PhotoGridActions {
  loadPage: (offset: number) => Promise<LoadedItems<GridPhoto> | null>;
  reorderAction: (photoIds: string[]) => Promise<FormErrorState>;
  deleteAction: (photoId: string) => Promise<FormErrorState>;
}

interface PhotoGridState {
  gallery: LoadMore<GridPhoto>;
  reorderState: FormErrorState;
  isBusy: boolean;
  reorder: (photoIds: string[]) => void;
  removePhoto: (photoId: string) => Promise<FormErrorState>;
}

export function usePhotoGrid(
  initialPage: LoadedItems<GridPhoto>,
  { loadPage, reorderAction, deleteAction }: PhotoGridActions,
): PhotoGridState {
  const gallery = useLoadMore(initialPage, loadPage);
  const [reorderState, reorder, isBusy] = useActionState(
    async (_previous: FormErrorState, photoIds: string[]) => {
      const result = await reorderAction(photoIds);
      if (!result.errorMessage) {
        gallery.update((photos) => sortByIds(photos, photoIds));
      }
      return result;
    },
    INITIAL_FORM_ERROR_STATE,
  );

  const removePhoto = async (photoId: string): Promise<FormErrorState> => {
    const result = await deleteAction(photoId);
    if (!result.errorMessage) {
      gallery.update((photos) => photos.filter((photo) => photo.id !== photoId));
    }
    return result;
  };

  return { gallery, reorderState, isBusy, reorder, removePhoto };
}
