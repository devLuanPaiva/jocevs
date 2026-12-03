import type { ReactElement } from 'react';
import { ConfirmDeleteDialog } from '@/components/ui/ConfirmDeleteDialog';
import { resetMatchResultsAction } from '../../actions/match-actions';

export function ResetMatchResultsButton(): ReactElement {
  return (
    <ConfirmDeleteDialog
      triggerLabel="Restaurar placares"
      title="Restaurar os placares de todas as partidas?"
      description="Os resultados, os pênaltis e o melhor jogador de todas as partidas finalizadas serão apagados e elas voltarão a ser agendadas. A classificação é recalculada. Esta ação não pode ser desfeita."
      confirmLabel="Restaurar placares"
      pendingLabel="Restaurando…"
      action={resetMatchResultsAction}
    />
  );
}
