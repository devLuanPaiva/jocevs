import type { FormErrorState } from '@/lib/forms/form-errors';
import { usePhotoDeletionQueue, type PhotoDeletionQueue } from './use-photo-deletion-queue';
import { usePhotoSelection, type PhotoSelection } from './use-photo-selection';

interface PhotoBulkDelete {
  selection: PhotoSelection;
  deletion: PhotoDeletionQueue;
  deleteSelected: () => void;
}

export function usePhotoBulkDelete(
  removePhoto: (photoId: string) => Promise<FormErrorState>,
): PhotoBulkDelete {
  const selection = usePhotoSelection();
  const deletion = usePhotoDeletionQueue(removePhoto);

  const deleteSelected = (): void => {
    deletion.start(selection.selectedIds);
    selection.stopSelecting();
  };

  return { selection, deletion, deleteSelected };
}
