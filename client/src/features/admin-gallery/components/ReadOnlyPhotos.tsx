import type { ReactElement } from 'react';
import type { GridPhoto } from '../types';
import { ReadOnlyPhoto } from './ReadOnlyPhoto';

interface ReadOnlyPhotosProps {
  photos: GridPhoto[];
}

export function ReadOnlyPhotos({ photos }: Readonly<ReadOnlyPhotosProps>): ReactElement {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((photo, index) => (
        <ReadOnlyPhoto key={photo.id} photo={photo} position={index + 1} />
      ))}
    </ul>
  );
}
