import { describe, expect, it } from 'vitest';
import { describeBackupResult, describeBackupStatus } from './backup-messages';

describe('describeBackupStatus', () => {
  it('shows the time of the last backup in the time zone of the festival', () => {
    expect(
      describeBackupStatus({ entity: 'teams', files: 3, updatedAt: '2026-12-20T15:30:00.000Z' }),
    ).toBe('Último backup em 20/12/2026 às 12:30 · 3 arquivos');
  });

  it.each([
    { scenario: 'the api did not answer about it', status: undefined },
    { scenario: 'it was never saved', status: { entity: 'teams', files: 0, updatedAt: null } },
  ] as const)('says there is no backup when $scenario', ({ status }) => {
    expect(describeBackupStatus(status)).toBe('Nenhum backup salvo ainda.');
  });
});

describe('describeBackupResult', () => {
  it('tells how many items were saved and in how many files', () => {
    expect(describeBackupResult({ entity: 'matches', count: 1, files: 1, updatedAt: null })).toBe(
      'Backup concluído: 1 item salvo em 1 arquivo.',
    );
    expect(describeBackupResult({ entity: 'matches', count: 245, files: 3, updatedAt: null })).toBe(
      'Backup concluído: 245 itens salvos em 3 arquivos.',
    );
  });
});
