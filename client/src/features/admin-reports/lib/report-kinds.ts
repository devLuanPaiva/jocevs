export type ReportKind = 'jogos' | 'classificacao';

export interface ReportDefinition {
  kind: ReportKind;
  title: string;
  description: string;
  apiPath: string;
}

export const REPORT_DEFINITIONS: ReportDefinition[] = [
  {
    kind: 'jogos',
    title: 'Tabela de jogos',
    description: 'Todas as partidas por dia, com horário, local, fase e placar.',
    apiPath: '/reports/matches',
  },
  {
    kind: 'classificacao',
    title: 'Classificação dos grupos',
    description: 'A tabela de cada grupo, com pontos, saldo e classificados.',
    apiPath: '/reports/standings',
  },
];

export function findReportDefinition(kind: string): ReportDefinition | undefined {
  return REPORT_DEFINITIONS.find((definition) => definition.kind === kind);
}
