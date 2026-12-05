import Image from 'next/image';
import type { ReactElement } from 'react';
import type { GridPhoto } from '../types';
import { THUMBNAIL_SIZE } from './PhotoHandle';

interface ReadOnlyPhotoProps {
  photo: GridPhoto;
  position: number;
}

export function ReadOnlyPhoto({ photo, position }: Readonly<ReadOnlyPhotoProps>): ReactElement {
  return (
    <li>
      <Image
        src={photo.url}
        alt={`Foto ${position}`}
        width={THUMBNAIL_SIZE}
        height={THUMBNAIL_SIZE}
        unoptimized
        className="aspect-square w-full rounded-xl bg-admin-canvas object-cover"
      />
    </li>
  );
}
