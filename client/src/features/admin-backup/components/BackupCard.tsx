'use client';

import { useActionState, type ReactElement } from 'react';
import { AdminCard } from '@/features/admin-shell/components/AdminCard';
import { ErrorAlert } from '@/features/admin-shell/components/ErrorAlert';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { createBackupAction } from '../actions/backup-actions';
import type { BackupActionState, BackupDefinition } from '../types';

const INITIAL_STATE: BackupActionState = { errorMessage: null, savedMessage: null };

interface BackupCardProps {
  definition: BackupDefinition;
  statusText: string;
}

export function BackupCard({ definition, statusText }: Readonly<BackupCardProps>): ReactElement {
  const [state, formAction] = useActionState(
    () => createBackupAction(definition.entity),
    INITIAL_STATE,
  );
  const titleId = `backup-${definition.entity}-title`;

  return (
    <AdminCard titleId={titleId} title={definition.title} description={definition.description}>
      <p className="text-sm font-semibold">{statusText}</p>
      <form action={formAction} className="flex flex-col gap-4">
        {state.errorMessage ? <ErrorAlert text={state.errorMessage} /> : null}
        {state.savedMessage ? (
          <p
            role="status"
            className="rounded-xl bg-success/10 p-4 text-sm font-semibold text-success"
          >
            {state.savedMessage}
          </p>
        ) : null}
        <SubmitButton pendingLabel="Salvando backup…">Fazer backup</SubmitButton>
      </form>
    </AdminCard>
  );
}
