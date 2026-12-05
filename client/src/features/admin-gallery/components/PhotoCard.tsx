import Image from 'next/image';
import type { ReactElement } from 'react';
import { ConfirmDeleteDialog } from '@/components/ui/ConfirmDeleteDialog';
import type { FormErrorState } from '@/lib/forms/form-errors';
import type { GridPhoto } from '../types';

export const THUMBNAIL_SIZE = 320;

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
  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-admin-line bg-admin-surface p-2">
      <Image
        src={photo.url}
        alt={`Foto ${position}`}
        width={THUMBNAIL_SIZE}
        height={THUMBNAIL_SIZE}
        unoptimized
        className="aspect-square w-full rounded-xl bg-admin-canvas object-cover"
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
