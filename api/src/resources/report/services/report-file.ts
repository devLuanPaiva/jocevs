import type { ReportFileDto } from '../dto/report-file.dto';
import { renderReportPdf } from '../pdf/report-pdf.renderer';
import type { ReportDocument } from '../rules/report-document';
import { dayKey } from '../rules/report-labels';
import type { ReportScope } from './report-catalog.service';

export type ReportContent = Pick<ReportDocument, 'title' | 'sections' | 'emptyMessage' | 'legend'>;

export async function renderReportFile(
  filePrefix: string,
  scope: ReportScope,
  content: ReportContent,
): Promise<ReportFileDto> {
  const issuedAt = new Date();
  const pdf = await renderReportPdf({
    ...content,
    editionName: scope.editionName,
    scope: scope.description,
    issuedAt,
  });
  return { fileName: `${filePrefix}-${dayKey(issuedAt)}.pdf`, content: pdf };
}
