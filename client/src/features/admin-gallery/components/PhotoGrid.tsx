'use client';

import { startTransition, useActionState, type ReactElement } from 'react';
import { EmptyState } from '@/components/feedback/EmptyState';
import { INITIAL_FORM_ERROR_STATE, type FormErrorState } from '@/lib/forms/form-errors';
import { movePhoto } from '../lib/move-photo';
import type { GridPhoto } from '../types';
import { PhotoCard } from './PhotoCard';
import { ReadOnlyPhoto } from './ReadOnlyPhoto';

interface PhotoGridProps {
  photos: GridPhoto[];
  canManage: boolean;
  reorderAction: (photoIds: string[]) => Promise<FormErrorState>;
  deleteAction: (photoId: string) => Promise<FormErrorState>;
}

export function PhotoGrid({
  photos,
  canManage,
  reorderAction,
  deleteAction,
}: Readonly<PhotoGridProps>): ReactElement {
  const [state, reorder, isBusy] = useActionState(
    (_previous: FormErrorState, photoIds: string[]) => reorderAction(photoIds),
    INITIAL_FORM_ERROR_STATE,
  );
  const ids = photos.map((photo) => photo.id);

  if (photos.length === 0) {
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
      {state.errorMessage ? (
        <p role="alert" className="rounded-xl bg-danger/10 p-4 text-sm font-semibold text-danger">
          {state.errorMessage}
        </p>
      ) : null}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, index) =>
          canManage ? (
            <PhotoCard
              key={photo.id}
              photo={photo}
              position={index + 1}
              isFirst={index === 0}
              isLast={index === photos.length - 1}
              isBusy={isBusy}
              onMove={(offset) => startTransition(() => reorder(movePhoto(ids, index, offset)))}
              deleteAction={deleteAction}
            />
          ) : (
            <ReadOnlyPhoto key={photo.id} photo={photo} position={index + 1} />
          ),
        )}
      </ul>
    </section>
  );
}
