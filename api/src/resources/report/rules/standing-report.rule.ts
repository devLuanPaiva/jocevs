import type { GroupStandingsResponseDto } from '../../standing/dto/standing-response.dto';
import { column, type ReportSection, type ReportTable } from './report-document';

export interface CategoryStandings {
  heading: string;
  groups: GroupStandingsResponseDto[];
}

export const STANDING_REPORT_LEGEND =
  'Pts: pontos · J: jogos · V: vitórias · E: empates · D: derrotas · ' +
  'GP: gols pró · GC: gols contra · SG: saldo de gols';

const NO_GROUPS = 'Nenhum grupo cadastrado nesta categoria.';
const QUALIFIED = 'Classificado';

const STANDING_COLUMNS = [
  column('Pos.', 5, 'center'),
  column('Equipe', 32),
  column('Pts', 6, 'center'),
  column('J', 5, 'center'),
  column('V', 5, 'center'),
  column('E', 5, 'center'),
  column('D', 5, 'center'),
  column('GP', 5, 'center'),
  column('GC', 5, 'center'),
  column('SG', 5, 'center'),
  column('Situação', 12, 'center'),
];

type StandingRow = GroupStandingsResponseDto['rows'][number];

function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

function toRow(row: StandingRow): string[] {
  return [
    `${row.position}º`,
    row.teamName,
    String(row.points),
    String(row.played),
    String(row.wins),
    String(row.draws),
    String(row.losses),
    String(row.goalsFor),
    String(row.goalsAgainst),
    signed(row.goalDifference),
    row.qualifiedPosition === null ? '' : QUALIFIED,
  ];
}

function toGroupTable(group: GroupStandingsResponseDto): ReportTable {
  return {
    caption: `Grupo ${group.groupName}`,
    columns: STANDING_COLUMNS,
    rows: group.rows.map(toRow),
  };
}

export function buildStandingSections(categories: CategoryStandings[]): ReportSection[] {
  return categories.map((category) => ({
    heading: category.heading,
    tables: category.groups.map(toGroupTable),
    emptyNote: NO_GROUPS,
  }));
}
