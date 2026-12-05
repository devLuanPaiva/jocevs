'use client';

import { startTransition, type ReactElement } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { LoadMoreFooter } from '@/components/ui/LoadMoreFooter';
import { photosShownLabel } from '@/features/gallery/lib/photo-count-label';
import type { FormErrorState } from '@/lib/forms/form-errors';
import type { LoadedItems } from '@/lib/pagination/load-more';
import { usePhotoGrid } from '../hooks/use-photo-grid';
import { movePhoto } from '../lib/move-photo';
import type { GridPhoto } from '../types';
import { PhotoCard } from './PhotoCard';
import { ReorderNotices } from './ReorderNotices';
import { ReadOnlyPhoto } from './ReadOnlyPhoto';
import { SortablePhotos } from './SortablePhotos';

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
  const photos = gallery.items;
  const ids = photos.map((photo) => photo.id);
  const requestOrder = (photoIds: string[]): void => startTransition(() => reorder(photoIds));

  if (gallery.total === 0) {
    return (
      <EmptyState
        tone="admin"
        icon="image"
        title="Este álbum ainda não tem fotos"
        description="Envie as primeiras fotos acima. Elas aparecem aqui na ordem do álbum."
      />
    );
  }
  return (
    <section aria-label="Fotos do álbum" className="flex flex-col gap-3">
      <ReorderNotices errorMessage={reorderState.errorMessage} canManage={canManage} />
      {canManage ? (
        <SortablePhotos photoIds={ids} onReorder={requestOrder}>
          {photos.map((photo, index) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              position={index + 1}
              isFirst={index === 0}
              isLast={index === photos.length - 1}
              isBusy={isBusy}
              onMove={(offset) => requestOrder(movePhoto(ids, index, offset))}
              deleteAction={removePhoto}
            />
          ))}
        </SortablePhotos>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <ReadOnlyPhoto key={photo.id} photo={photo} position={index + 1} />
          ))}
        </ul>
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
