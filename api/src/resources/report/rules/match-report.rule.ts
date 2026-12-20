import type { Match } from '../../match/entities/match.entity';
import { MatchResultType, MatchStatus } from '../../match/enums/match.enums';
import { dayKey, dayLabel, locationLabel, stageLabel, timeLabel } from './report-labels';
import { column, type ReportSection } from './report-document';

export type ReportMatch = Pick<
  Match,
  | 'scheduledAt'
  | 'location'
  | 'round'
  | 'status'
  | 'resultType'
  | 'scoreA'
  | 'scoreB'
  | 'penaltiesA'
  | 'penaltiesB'
  | 'winnerId'
  | 'teamAId'
>;

export interface MatchReportEntry {
  match: ReportMatch;
  modalityLabel: string;
  categoryLabel: string;
  groupName: string | undefined;
  teamAName: string;
  teamBName: string;
}

export const MATCH_REPORT_LEGEND =
  'W x O: vitória por W.O. (W indica a equipe vencedora) · pên.: disputa de pênaltis';

const MATCH_COLUMNS = [
  column('Hora', 6, 'center'),
  column('Local', 7),
  column('Modalidade', 8),
  column('Categoria', 13),
  column('Fase', 11),
  column('Equipe A', 23, 'right'),
  column('Placar', 11, 'center'),
  column('Equipe B', 23),
];

const VERSUS = 'x';

function penaltiesLabel(match: ReportMatch): string {
  if (match.penaltiesA === null || match.penaltiesB === null) {
    return '';
  }
  return ` (${match.penaltiesA} ${VERSUS} ${match.penaltiesB} pên.)`;
}

function playedScoreLabel(match: ReportMatch): string {
  return `${match.scoreA ?? 0} ${VERSUS} ${match.scoreB ?? 0}${penaltiesLabel(match)}`;
}

export function scoreLabel(match: ReportMatch): string {
  if (match.status === MatchStatus.SCHEDULED) {
    return VERSUS;
  }
  if (match.resultType === MatchResultType.DOUBLE_WALKOVER) {
    return 'W.O. duplo';
  }
  if (match.resultType === MatchResultType.WALKOVER) {
    return match.winnerId === match.teamAId ? 'W x O' : 'O x W';
  }
  return playedScoreLabel(match);
}

function toRow(entry: MatchReportEntry): string[] {
  const { match } = entry;
  return [
    timeLabel(match.scheduledAt),
    locationLabel(match.location),
    entry.modalityLabel,
    entry.categoryLabel,
    stageLabel(match.round, entry.groupName),
    entry.teamAName,
    scoreLabel(match),
    entry.teamBName,
  ];
}

interface MatchDay {
  date: Date;
  entries: MatchReportEntry[];
}

function groupByDay(entries: MatchReportEntry[]): MatchDay[] {
  const days = new Map<string, MatchDay>();
  for (const entry of entries) {
    const key = dayKey(entry.match.scheduledAt);
    const day = days.get(key) ?? { date: entry.match.scheduledAt, entries: [] };
    days.set(key, { ...day, entries: [...day.entries, entry] });
  }
  return [...days.values()];
}

function byKickoff(first: MatchReportEntry, second: MatchReportEntry): number {
  return first.match.scheduledAt.getTime() - second.match.scheduledAt.getTime();
}

export function buildMatchSections(entries: MatchReportEntry[]): ReportSection[] {
  return groupByDay([...entries].sort(byKickoff)).map((day) => ({
    heading: dayLabel(day.date),
    tables: [{ caption: null, columns: MATCH_COLUMNS, rows: day.entries.map(toRow) }],
    emptyNote: '',
  }));
}
