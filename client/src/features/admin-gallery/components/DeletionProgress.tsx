import type { ReactElement } from 'react';
import { describeDeletionSummary } from '../lib/summarize-deletions';
import { summarizeUploads } from '../lib/summarize-uploads';
import type { DeletionItem } from '../types';

interface DeletionProgressProps {
  items: DeletionItem[];
  isRunning: boolean;
  onRetryFailed: () => void;
}

function distinctMessages(items: DeletionItem[]): string[] {
  const messages = items.flatMap(({ message }) => (message ? [message] : []));
  return [...new Set(messages)];
}

export function DeletionProgress({
  items,
  isRunning,
  onRetryFailed,
}: Readonly<DeletionProgressProps>): ReactElement | null {
  const summary = summarizeUploads(items);
  if (summary.total === 0) {
    return null;
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p aria-live="polite" className="text-sm font-semibold">
            {describeDeletionSummary(summary)}
          </p>
          <progress
            className="h-2 w-full"
            max={summary.total}
            value={summary.done + summary.failed}
            aria-label="Progresso da exclusão"
          />
        </div>
        {summary.failed > 0 ? (
          <button
            type="button"
            disabled={isRunning}
            onClick={onRetryFailed}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-admin-line bg-admin-surface px-4 font-semibold transition-colors hover:border-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Tentar excluir de novo as que falharam
          </button>
        ) : null}
      </div>
      {distinctMessages(items).map((message) => (
        <p
          key={message}
          role="alert"
          className="rounded-xl bg-danger/10 p-3 text-sm font-semibold text-danger"
        >
          {message}
        </p>
      ))}
    </div>
  );
}
