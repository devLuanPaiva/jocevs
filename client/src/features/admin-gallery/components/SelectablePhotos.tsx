import Image from 'next/image';
import type { ReactElement } from 'react';
import type { GridPhoto } from '../types';
import { THUMBNAIL_SIZE } from './PhotoHandle';

interface SelectablePhotosProps {
  photos: GridPhoto[];
  selectedIds: string[];
  onToggle: (photoId: string) => void;
}

export function SelectablePhotos({
  photos,
  selectedIds,
  onToggle,
}: Readonly<SelectablePhotosProps>): ReactElement {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((photo, index) => {
        const isSelected = selectedIds.includes(photo.id);
        return (
          <li key={photo.id}>
            <label
              className={`relative block cursor-pointer rounded-2xl border-2 p-1 ${
                isSelected ? 'border-brand-500' : 'border-transparent'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggle(photo.id)}
                aria-label={`Selecionar a foto ${index + 1}`}
                className="absolute left-3 top-3 z-10 size-6 accent-brand-600"
              />
              <Image
                src={photo.url}
                alt={`Foto ${index + 1}`}
                width={THUMBNAIL_SIZE}
                height={THUMBNAIL_SIZE}
                unoptimized
                className={`aspect-square w-full rounded-xl bg-admin-canvas object-cover ${
                  isSelected ? 'opacity-70' : ''
                }`}
              />
            </label>
          </li>
        );
      })}
    </ul>
  );
}
