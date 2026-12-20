import { column, type ReportDocument } from '../rules/report-document';
import { renderReportPdf } from './report-pdf.renderer';

const PAGE_OBJECT = /\/Type \/Page\b/g;

function countPages(pdf: Buffer): number {
  return pdf.toString('latin1').match(PAGE_OBJECT)?.length ?? 0;
}

function report(rowCount: number): ReportDocument {
  return {
    title: 'Tabela de jogos',
    editionName: 'JOCEVS 2026',
    scope: 'Todas as modalidades e categorias',
    issuedAt: new Date('2026-12-20T12:00:00Z'),
    emptyMessage: 'Nenhuma partida cadastrada.',
    legend: 'W x O: vitória por W.O.',
    sections: [
      {
        heading: 'Sábado, 12 de dezembro de 2026',
        emptyNote: '',
        tables: [
          {
            caption: 'Grupo A',
            columns: [column('Equipe', 3), column('Pts', 1, 'center')],
            rows: Array.from({ length: rowCount }, (_, index) => [`Equipe ${index}`, '3']),
          },
        ],
      },
    ],
  };
}

describe('renderReportPdf', () => {
  it('produces a single page for a short report, footer included', async () => {
    const pdf = await renderReportPdf(report(5));

    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    expect(countPages(pdf)).toBe(1);
  });

  it('continues a long table on the following pages', async () => {
    expect(countPages(await renderReportPdf(report(60)))).toBe(3);
  });

  it('renders the empty message when there is nothing to list', async () => {
    const pdf = await renderReportPdf({ ...report(0), sections: [] });

    expect(countPages(pdf)).toBe(1);
  });
});
