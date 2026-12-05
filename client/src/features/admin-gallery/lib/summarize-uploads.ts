import type { UploadItem } from '../types';

export interface UploadSummary {
  total: number;
  done: number;
  failed: number;
}

export function summarizeUploads(items: UploadItem[]): UploadSummary {
  return {
    total: items.length,
    done: items.filter((item) => item.status === 'done').length,
    failed: items.filter((item) => item.status === 'failed').length,
  };
}

export function describeUploadSummary({ total, done, failed }: UploadSummary): string {
  const progress = `${done} de ${total} ${total === 1 ? 'foto enviada' : 'fotos enviadas'}`;
  if (failed === 0) {
    return progress;
  }
  return `${progress} · ${failed} ${failed === 1 ? 'falhou' : 'falharam'}`;
}
