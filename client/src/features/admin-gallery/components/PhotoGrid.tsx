'use client';

import { startTransition, type ReactElement } from 'react';
import { LoadMoreFooter } from '@/components/ui/LoadMoreFooter';
import { photosShownLabel } from '@/features/gallery/lib/photo-count-label';
import type { FormErrorState } from '@/lib/forms/form-errors';
import type { LoadedItems } from '@/lib/pagination/load-more';
import { usePhotoBulkDelete } from '../hooks/use-photo-bulk-delete';
import { usePhotoGrid } from '../hooks/use-photo-grid';
import type { GridPhoto } from '../types';
import { DeletionProgress } from './DeletionProgress';
import { EmptyAlbum } from './EmptyAlbum';
import { ManagedPhotos } from './ManagedPhotos';
import { ReorderNotices } from './ReorderNotices';
import { ReadOnlyPhotos } from './ReadOnlyPhotos';
import { SelectionToolbar } from './SelectionToolbar';

interface PhotoGridProps {
  initialPage: LoadedItems<GridPhoto>;
  loadPage: (offset: number) => Promise<LoadedItems<GridPhoto> | null>;
  canManage: boolean;
  reorderAction: (photoIds: string[]) => Promise<FormErrorState>;
  deleteAction: (photoId: string) => Promise<FormErrorState>;
}

export function PhotoGrid({
  initialPage,
  canManage,
  ...actions
}: Readonly<PhotoGridProps>): ReactElement {
  const { gallery, reorderState, isBusy, reorder, removePhoto } = usePhotoGrid(
    initialPage,
    actions,
  );
  const { selection, deletion, deleteSelected } = usePhotoBulkDelete(removePhoto);
  const photos = gallery.items;
  const ids = photos.map((photo) => photo.id);
  const requestOrder = (photoIds: string[]): void => startTransition(() => reorder(photoIds));

  if (gallery.total === 0) {
    return <EmptyAlbum />;
  }
  return (
    <section aria-label="Fotos do álbum" className="flex flex-col gap-3">
      <ReorderNotices
        errorMessage={reorderState.errorMessage}
        canManage={canManage && !selection.isSelecting}
      />
      {canManage ? (
        <SelectionToolbar
          selection={selection}
          loadedIds={ids}
          isDeleting={deletion.isRunning}
          onDeleteSelected={deleteSelected}
        />
      ) : null}
      <DeletionProgress
        items={deletion.items}
        isRunning={deletion.isRunning}
        onRetryFailed={deletion.retryFailed}
      />
      {canManage ? (
        <ManagedPhotos
          photos={photos}
          isSelecting={selection.isSelecting}
          selectedIds={selection.selectedIds}
          isBusy={isBusy}
          onToggle={selection.toggle}
          onReorder={requestOrder}
          deleteAction={removePhoto}
        />
      ) : (
        <ReadOnlyPhotos photos={photos} />
      )}
      <LoadMoreFooter
        tone="admin"
        summary={photosShownLabel(photos.length, gallery.total)}
        hasMore={gallery.hasMore}
        isLoading={gallery.isLoading}
        hasFailed={gallery.hasFailed}
        onLoadMore={gallery.loadMore}
      />
    </section>
  );
}
