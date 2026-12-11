import type { ReactElement } from 'react';
import { movePhoto } from '../lib/move-photo';
import type { GridPhoto } from '../types';
import type { FormErrorState } from '@/lib/forms/form-errors';
import { PhotoCard } from './PhotoCard';
import { SelectablePhotos } from './SelectablePhotos';
import { SortablePhotos } from './SortablePhotos';

interface ManagedPhotosProps {
  photos: GridPhoto[];
  isSelecting: boolean;
  selectedIds: string[];
  isBusy: boolean;
  onToggle: (photoId: string) => void;
  onReorder: (photoIds: string[]) => void;
  deleteAction: (photoId: string) => Promise<FormErrorState>;
}

export function ManagedPhotos({
  photos,
  isSelecting,
  selectedIds,
  isBusy,
  onToggle,
  onReorder,
  deleteAction,
}: Readonly<ManagedPhotosProps>): ReactElement {
  if (isSelecting) {
    return <SelectablePhotos photos={photos} selectedIds={selectedIds} onToggle={onToggle} />;
  }
  const ids = photos.map((photo) => photo.id);
  return (
    <SortablePhotos photoIds={ids} onReorder={onReorder}>
      {photos.map((photo, index) => (
        <PhotoCard
          key={photo.id}
          photo={photo}
          position={index + 1}
          isFirst={index === 0}
          isLast={index === photos.length - 1}
          isBusy={isBusy}
          onMove={(offset) => onReorder(movePhoto(ids, index, offset))}
          deleteAction={deleteAction}
        />
      ))}
    </SortablePhotos>
  );
}
