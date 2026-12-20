import type { BackupResult, BackupStatus } from '../types';

const savedAtFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Fortaleza',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function plural(count: number, singular: string, pluralForm: string): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}

export function describeBackupStatus(status: BackupStatus | undefined): string {
  if (!status?.updatedAt) {
    return 'Nenhum backup salvo ainda.';
  }
  const savedAt = savedAtFormat.format(new Date(status.updatedAt)).replace(', ', ' às ');
  return `Último backup em ${savedAt} · ${plural(status.files, 'arquivo', 'arquivos')}`;
}

export function describeBackupResult(result: BackupResult): string {
  const items = plural(result.count, 'item salvo', 'itens salvos');
  return `Backup concluído: ${items} em ${plural(result.files, 'arquivo', 'arquivos')}.`;
}
