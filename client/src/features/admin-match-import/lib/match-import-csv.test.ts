import { describe, expect, it } from 'vitest';
import type { MatchImportCategory } from '../types';
import { parseMatchImportCsv } from './match-import-csv';

const CATEGORIES: MatchImportCategory[] = [
  {
    id: 'cadete',
    sport: 'HANDBALL',
    name: 'Cadete Feminino',
    teams: [
      { id: 'ashc', name: 'ASHC', abbreviation: null, groupId: 'g', groupName: 'Grupo U' },
      { id: 'hrs', name: 'HRS', abbreviation: null, groupId: 'g', groupName: 'Grupo U' },
    ],
  },
];

const HEADER = 'number,date,time,sport,category,group,team_a,team_b,location';

function parse(...lines: string[]): ReturnType<typeof parseMatchImportCsv> {
  return parseMatchImportCsv([HEADER, ...lines].join('\n'), CATEGORIES);
}

describe('parseMatchImportCsv', () => {
  it('links the category and the teams, and converts the location', () => {
    const result = parse('24,2026-12-05,18:50,HANDBALL,Cadete Feminino,U,ASHC,HRS,PRACA_1');

    expect(result).toMatchObject({
      ok: true,
      drafts: [
        {
          categoryId: 'cadete',
          teamAId: 'ashc',
          teamBId: 'hrs',
          date: '2026-12-05',
          time: '18:50',
          location: 'SQUARE_1',
        },
      ],
    });
  });

  it('keeps the team empty when it cannot be matched, so the user chooses one', () => {
    const result = parse('1,2026-12-05,08:00,HANDBALL,Cadete Feminino,U,ASHC,DESCONHECIDO,GINASIO');

    expect(result).toMatchObject({
      ok: true,
      drafts: [{ teamAId: 'ashc', teamBId: '', csvTeamB: 'DESCONHECIDO', location: 'GYMNASIUM' }],
    });
  });

  it('does not link a category that does not exist and ignores an unknown location', () => {
    const result = parse('1,2026-12-05,08:00,HANDBALL,Sub-99,U,ASHC,HRS,QUADRA');

    expect(result).toMatchObject({
      ok: true,
      drafts: [{ categoryId: null, teamAId: '', location: '' }],
    });
  });

  it.each([
    ['an empty file', '', 'O arquivo está vazio.'],
    ['a missing column', 'sport,category,date,time,team_a', 'Faltam colunas no arquivo: team_b.'],
    ['a file without matches', HEADER, 'O arquivo não tem nenhuma partida.'],
  ])('refuses %s', (_description, text, message) => {
    expect(parseMatchImportCsv(text, CATEGORIES)).toEqual({ ok: false, message });
  });
});
