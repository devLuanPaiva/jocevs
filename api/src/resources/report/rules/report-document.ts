export type ColumnAlign = 'left' | 'center' | 'right';

export interface ReportColumn {
  header: string;
  weight: number;
  align: ColumnAlign;
}

export interface ReportTable {
  caption: string | null;
  columns: ReportColumn[];
  rows: string[][];
}

export interface ReportSection {
  heading: string;
  tables: ReportTable[];
  emptyNote: string;
}

export interface ReportDocument {
  title: string;
  editionName: string;
  scope: string;
  issuedAt: Date;
  sections: ReportSection[];
  emptyMessage: string;
  legend: string | null;
}

export function column(header: string, weight: number, align: ColumnAlign = 'left'): ReportColumn {
  return { header, weight, align };
}
