import { parseCsv } from '@/features/admin-team-import/lib/csv';
import {
  findCategoryId,
  findMissingColumns,
  indexColumns,
  readCell,
  type ColumnIndexes,
} from '@/features/admin-team-import/lib/csv-columns';
import type { MatchCsvParseResult, MatchDraft, MatchImportCategory } from '../types';
import { MAX_IMPORT_MATCHES } from './match-import-limits';
import { findTeamId } from './team-matching';

const REQUIRED_COLUMNS = ['sport', 'category', 'date', 'time', 'team_a', 'team_b'];

const LOCATION_BY_CODE: Record<string, string> = {
  GINASIO: 'GYMNASIUM',
  PRACA_1: 'SQUARE_1',
  PRACA_2: 'SQUARE_2',
  GYMNASIUM: 'GYMNASIUM',
  SQUARE_1: 'SQUARE_1',
  SQUARE_2: 'SQUARE_2',
};

interface ParseContext {
  indexes: ColumnIndexes;
  categories: MatchImportCategory[];
}

function toLocation(code: string): string {
  return LOCATION_BY_CODE[code.toUpperCase()] ?? '';
}

function toDraft(cells: string[], index: number, context: ParseContext): MatchDraft {
  const read = (column: string): string => readCell(cells, context.indexes, column);
  const categoryId = findCategoryId(context.categories, read('sport'), read('category'));
  const teams = context.categories.find((category) => category.id === categoryId)?.teams ?? [];
  return {
    key: `row-${index}`,
    categoryId,
    sport: read('sport').toUpperCase(),
    categoryName: read('category'),
    csvGroup: read('group'),
    csvTeamA: read('team_a'),
    csvTeamB: read('team_b'),
    teamAId: findTeamId(teams, read('team_a')),
    teamBId: findTeamId(teams, read('team_b')),
    date: read('date'),
    time: read('time'),
    location: toLocation(read('location')),
  };
}

function findFileProblem(header: string[] | undefined, lines: string[][]): string | null {
  if (!header) {
    return 'O arquivo está vazio.';
  }
  const missing = findMissingColumns(indexColumns(header), REQUIRED_COLUMNS);
  if (missing.length > 0) {
    return `Faltam colunas no arquivo: ${missing.join(', ')}.`;
  }
  if (lines.length === 0) {
    return 'O arquivo não tem nenhuma partida.';
  }
  return lines.length > MAX_IMPORT_MATCHES
    ? `O arquivo tem mais de ${MAX_IMPORT_MATCHES} partidas. Divida em partes.`
    : null;
}

export function parseMatchImportCsv(
  text: string,
  categories: MatchImportCategory[],
): MatchCsvParseResult {
  const [header, ...lines] = parseCsv(text);
  const message = findFileProblem(header, lines);
  if (message || !header) {
    return { ok: false, message: message ?? 'O arquivo está vazio.' };
  }
  const context = { indexes: indexColumns(header), categories };
  return { ok: true, drafts: lines.map((cells, index) => toDraft(cells, index, context)) };
}
