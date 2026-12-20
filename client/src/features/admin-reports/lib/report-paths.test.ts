import { describe, expect, it } from 'vitest';
import { findReportDefinition } from './report-kinds';
import { fileNameFromDisposition, reportApiPath, reportDownloadPath } from './report-paths';

const ALL_IDS = ['futsal-sub-15', 'futsal-adult', 'handball-sub-17'];

describe('reportDownloadPath', () => {
  it('asks for the full report when every category is chosen', () => {
    expect(
      reportDownloadPath({ kind: 'jogos', selectedIds: [...ALL_IDS].reverse(), allIds: ALL_IDS }),
    ).toBe('/admin/relatorios/jogos');
  });

  it('lists only the chosen categories otherwise', () => {
    expect(
      reportDownloadPath({
        kind: 'classificacao',
        selectedIds: ['futsal-adult', 'handball-sub-17'],
        allIds: ALL_IDS,
      }),
    ).toBe('/admin/relatorios/classificacao?categorias=futsal-adult%2Chandball-sub-17');
  });
});

describe('reportApiPath', () => {
  const matches = findReportDefinition('jogos');

  it('scopes the report to the edition and forwards the chosen categories', () => {
    expect(matches && reportApiPath(matches, 'edition-1', 'a,b')).toBe(
      '/reports/matches?editionId=edition-1&categoryIds=a%2Cb',
    );
  });

  it('leaves the categories out for the full report', () => {
    expect(matches && reportApiPath(matches, 'edition-1', null)).toBe(
      '/reports/matches?editionId=edition-1',
    );
  });
});

describe('fileNameFromDisposition', () => {
  it.each([
    ['attachment; filename="tabela-de-jogos-2026-12-20.pdf"', 'tabela-de-jogos-2026-12-20.pdf'],
    [null, 'relatorio.pdf'],
  ])('reads %s as %s', (header, expected) => {
    expect(fileNameFromDisposition(header, 'relatorio.pdf')).toBe(expected);
  });
});
