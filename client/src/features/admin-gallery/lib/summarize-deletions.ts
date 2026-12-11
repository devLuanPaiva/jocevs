import type { UploadSummary } from './summarize-uploads';

export function describeDeletionSummary({ total, done, failed }: UploadSummary): string {
  const progress = `${done} de ${total} ${total === 1 ? 'foto excluída' : 'fotos excluídas'}`;
  if (failed === 0) {
    return progress;
  }
  return `${progress} · ${failed} ${failed === 1 ? 'falhou' : 'falharam'}`;
}
