import type { ReactElement } from 'react';
import { ConfirmDeleteDialog } from '@/components/ui/ConfirmDeleteDialog';
import { INITIAL_FORM_ERROR_STATE, type FormErrorState } from '@/lib/forms/form-errors';
import type { PhotoSelection } from '../hooks/use-photo-selection';

const TOOLBAR_BUTTON_CLASS =
  'inline-flex min-h-11 items-center justify-center rounded-xl border border-admin-line bg-admin-surface px-4 text-sm font-semibold transition-colors hover:border-brand-500 disabled:cursor-not-allowed disabled:opacity-60';

interface SelectionToolbarProps {
  selection: PhotoSelection;
  loadedIds: string[];
  isDeleting: boolean;
  onDeleteSelected: () => void;
}

function describeSelection(count: number): string {
  if (count === 0) {
    return 'Nenhuma foto selecionada';
  }
  return `${count} ${count === 1 ? 'foto selecionada' : 'fotos selecionadas'}`;
}

export function SelectionToolbar({
  selection,
  loadedIds,
  isDeleting,
  onDeleteSelected,
}: Readonly<SelectionToolbarProps>): ReactElement {
  const count = selection.selectedIds.length;
  if (!selection.isSelecting) {
    return (
      <div>
        <button
          type="button"
          disabled={isDeleting}
          onClick={selection.startSelecting}
          className={TOOLBAR_BUTTON_CLASS}
        >
          Selecionar fotos
        </button>
      </div>
    );
  }
  const confirmDeletion = (): Promise<FormErrorState> => {
    onDeleteSelected();
    return Promise.resolve(INITIAL_FORM_ERROR_STATE);
  };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p aria-live="polite" className="text-sm font-semibold">
        {describeSelection(count)}
      </p>
      <button
        type="button"
        onClick={() => selection.selectAll(loadedIds)}
        className={TOOLBAR_BUTTON_CLASS}
      >
        Selecionar todas as carregadas
      </button>
      <button type="button" onClick={selection.stopSelecting} className={TOOLBAR_BUTTON_CLASS}>
        Cancelar
      </button>
      {count > 0 ? (
        <ConfirmDeleteDialog
          triggerLabel="Excluir selecionadas"
          title={`Excluir ${count} ${count === 1 ? 'foto' : 'fotos'}?`}
          description="As fotos somem da galeria e os arquivos são apagados, uma a uma. Esta ação não pode ser desfeita."
          confirmLabel="Excluir fotos"
          action={confirmDeletion}
        />
      ) : null}
    </div>
  );
}
