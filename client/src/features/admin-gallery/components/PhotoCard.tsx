import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { ReactElement } from 'react';
import { ConfirmDeleteDialog } from '@/components/ui/ConfirmDeleteDialog';
import type { FormErrorState } from '@/lib/forms/form-errors';
import type { GridPhoto } from '../types';
import { PhotoHandle } from './PhotoHandle';

const MOVE_BUTTON_CLASS =
  'inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-admin-line bg-admin-surface text-sm font-semibold transition-colors hover:border-brand-500 disabled:cursor-not-allowed disabled:opacity-60';

interface PhotoCardProps {
  photo: GridPhoto;
  position: number;
  isFirst: boolean;
  isLast: boolean;
  isBusy: boolean;
  onMove: (offset: number) => void;
  deleteAction: (photoId: string) => Promise<FormErrorState>;
}

export function PhotoCard({
  photo,
  position,
  isFirst,
  isLast,
  isBusy,
  onMove,
  deleteAction,
}: Readonly<PhotoCardProps>): ReactElement {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: photo.id,
    disabled: isBusy,
  });
  const dragStyle = { transform: CSS.Transform.toString(transform), transition };

  return (
    <li
      ref={setNodeRef}
      style={dragStyle}
      className={`relative flex flex-col gap-2 rounded-2xl border bg-admin-surface p-2 ${
        isDragging ? 'z-10 border-brand-500 opacity-80 shadow-lg' : 'border-admin-line'
      }`}
    >
      <PhotoHandle
        photo={photo}
        position={position}
        isCover={isFirst}
        attributes={attributes}
        listeners={listeners}
      />
      <div className="flex gap-2">
        <button
          type="button"
          disabled={isFirst || isBusy}
          onClick={() => onMove(-1)}
          className={MOVE_BUTTON_CLASS}
        >
          ‹ Antes
        </button>
        <button
          type="button"
          disabled={isLast || isBusy}
          onClick={() => onMove(1)}
          className={MOVE_BUTTON_CLASS}
        >
          Depois ›
        </button>
      </div>
      <ConfirmDeleteDialog
        triggerLabel="Excluir foto"
        title={`Excluir a foto ${position}?`}
        description="A foto some da galeria e os arquivos são apagados. Esta ação não pode ser desfeita."
        confirmLabel="Excluir foto"
        action={() => deleteAction(photo.id)}
      />
    </li>
  );
}
