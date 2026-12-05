import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core';
import Image from 'next/image';
import type { ReactElement } from 'react';
import type { GridPhoto } from '../types';

export const THUMBNAIL_SIZE = 320;

interface PhotoHandleProps {
  photo: GridPhoto;
  position: number;
  isCover: boolean;
  attributes: DraggableAttributes;
  listeners: DraggableSyntheticListeners;
}

export function PhotoHandle({
  photo,
  position,
  isCover,
  attributes,
  listeners,
}: Readonly<PhotoHandleProps>): ReactElement {
  return (
    <div
      {...attributes}
      {...listeners}
      aria-label={`Arrastar a foto ${position}`}
      className="relative cursor-grab touch-manipulation active:cursor-grabbing"
    >
      <Image
        src={photo.url}
        alt={`Foto ${position}`}
        width={THUMBNAIL_SIZE}
        height={THUMBNAIL_SIZE}
        unoptimized
        draggable={false}
        className="aspect-square w-full rounded-xl bg-admin-canvas object-cover"
      />
      {isCover ? (
        <span className="absolute left-2 top-2 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white shadow">
          Capa
        </span>
      ) : null}
    </div>
  );
}
