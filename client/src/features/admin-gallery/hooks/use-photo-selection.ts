import { useState } from 'react';

export interface PhotoSelection {
  isSelecting: boolean;
  selectedIds: string[];
  startSelecting: () => void;
  stopSelecting: () => void;
  toggle: (photoId: string) => void;
  selectAll: (photoIds: string[]) => void;
}

export function usePhotoSelection(): PhotoSelection {
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const stopSelecting = (): void => {
    setIsSelecting(false);
    setSelectedIds([]);
  };

  const toggle = (photoId: string): void => {
    setSelectedIds((current) =>
      current.includes(photoId) ? current.filter((id) => id !== photoId) : [...current, photoId],
    );
  };

  return {
    isSelecting,
    selectedIds,
    startSelecting: () => setIsSelecting(true),
    stopSelecting,
    toggle,
    selectAll: setSelectedIds,
  };
}
