import type { ReactElement } from 'react';

type LoadMoreTone = 'public' | 'admin';

const BUTTON_CLASS =
  'inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const TONE_CLASSES: Record<LoadMoreTone, { button: string; summary: string }> = {
  public: {
    button: `${BUTTON_CLASS} bg-brand-500 text-white hover:bg-brand-700`,
    summary: 'text-brand-900/70',
  },
  admin: {
    button: `${BUTTON_CLASS} border border-admin-line bg-admin-surface hover:border-brand-500`,
    summary: 'text-admin-muted',
  },
};

interface LoadMoreFooterProps {
  summary: string;
  hasMore: boolean;
  isLoading: boolean;
  hasFailed: boolean;
  onLoadMore: () => void;
  tone?: LoadMoreTone;
}

export function LoadMoreFooter({
  summary,
  hasMore,
  isLoading,
  hasFailed,
  onLoadMore,
  tone = 'public',
}: Readonly<LoadMoreFooterProps>): ReactElement | null {
  if (!hasMore) {
    return null;
  }
  const classes = TONE_CLASSES[tone];
  return (
    <div className="flex flex-col items-center gap-3">
      <p aria-live="polite" className={`text-sm ${classes.summary}`}>
        {summary}
      </p>
      {hasFailed ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          Não foi possível carregar mais fotos. Tente novamente.
        </p>
      ) : null}
      <button
        type="button"
        disabled={isLoading}
        aria-busy={isLoading}
        onClick={onLoadMore}
        className={classes.button}
      >
        {isLoading ? 'Carregando…' : 'Ver mais fotos'}
      </button>
    </div>
  );
}
