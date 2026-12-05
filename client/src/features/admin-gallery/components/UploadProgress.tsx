import type { ReactElement } from 'react';
import { describeUploadSummary, summarizeUploads } from '../lib/summarize-uploads';
import type { UploadItem } from '../types';

interface UploadProgressProps {
  items: UploadItem[];
  isRunning: boolean;
  onRetryFailed: () => void;
}

export function UploadProgress({
  items,
  isRunning,
  onRetryFailed,
}: Readonly<UploadProgressProps>): ReactElement | null {
  const summary = summarizeUploads(items);
  if (summary.total === 0) {
    return null;
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p aria-live="polite" className="text-sm font-semibold">
          {describeUploadSummary(summary)}
        </p>
        <progress
          className="h-2 w-full"
          max={summary.total}
          value={summary.done + summary.failed}
          aria-label="Progresso do envio"
        />
      </div>
      {summary.failed > 0 ? (
        <button
          type="button"
          disabled={isRunning}
          onClick={onRetryFailed}
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-admin-line bg-admin-surface px-4 font-semibold transition-colors hover:border-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Reenviar as que falharam
        </button>
      ) : null}
    </div>
  );
}
