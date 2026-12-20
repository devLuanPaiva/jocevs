import type { ReportDocument, ReportSection, ReportTable } from '../rules/report-document';
import { contentWidth, createReportPdf, drawFooters, type Pdf } from './report-page';
import {
  drawContinuation,
  drawLine,
  drawTable,
  ensureSpace,
  tableStartHeight,
} from './report-table';
import { COLORS, FONTS, PAGE } from './report-theme';

const HEADING_HEIGHT = 24;
const CAPTION_HEIGHT = 17;
const SECTION_GAP = 14;

function drawScope(doc: Pdf, report: ReportDocument): void {
  doc.font(FONTS.semibold.name).fontSize(9).fillColor(COLORS.ink);
  doc.text('Abrangência: ', PAGE.margin, doc.y, { continued: true, width: contentWidth(doc) });
  doc.font(FONTS.regular.name).fillColor(COLORS.muted).text(report.scope);
  doc.y += SECTION_GAP;
}

function drawHeading(doc: Pdf, heading: string): void {
  const y = doc.y;
  doc.rect(PAGE.margin, y + 2, 3, 14).fill(COLORS.accent);
  doc.font(FONTS.semibold.name).fontSize(12).fillColor(COLORS.brand);
  doc.text(heading, PAGE.margin + 10, y, { width: contentWidth(doc) - 10, lineBreak: false });
  doc.y = y + HEADING_HEIGHT;
}

function drawCaptionedTable(doc: Pdf, table: ReportTable, heading: string): void {
  if (table.caption) {
    if (ensureSpace(doc, CAPTION_HEIGHT + tableStartHeight(table.rows.length))) {
      drawContinuation(doc, heading);
    }
    doc.font(FONTS.semibold.name).fontSize(9.5).fillColor(COLORS.ink);
    drawLine(doc, { text: table.caption, height: CAPTION_HEIGHT });
  }
  drawTable(doc, table, heading);
  doc.y += SECTION_GAP;
}

function drawNote(doc: Pdf, note: string): void {
  doc.font(FONTS.regular.name).fontSize(9).fillColor(COLORS.muted);
  doc.text(note, PAGE.margin, doc.y, { width: contentWidth(doc) });
  doc.y += SECTION_GAP;
}

function sectionStartHeight(firstTable: ReportTable | undefined): number {
  if (!firstTable) {
    return HEADING_HEIGHT + CAPTION_HEIGHT;
  }
  const captionSpace = firstTable.caption ? CAPTION_HEIGHT : 0;
  return HEADING_HEIGHT + captionSpace + tableStartHeight(firstTable.rows.length);
}

function drawSection(doc: Pdf, section: ReportSection): void {
  const firstTable = section.tables[0];
  ensureSpace(doc, sectionStartHeight(firstTable));
  drawHeading(doc, section.heading);
  if (!firstTable) {
    drawNote(doc, section.emptyNote);
  }
  for (const table of section.tables) {
    drawCaptionedTable(doc, table, section.heading);
  }
}

function drawLegend(doc: Pdf, legend: string): void {
  ensureSpace(doc, CAPTION_HEIGHT * 2);
  doc.font(FONTS.regular.name).fontSize(7.5).fillColor(COLORS.muted);
  doc.text(legend, PAGE.margin, doc.y, { width: contentWidth(doc) });
}

function collectBytes(doc: Pdf): Promise<Buffer> {
  const chunks: Buffer[] = [];
  return new Promise((resolve, reject) => {
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    doc.on('error', reject);
  });
}

function drawBody(doc: Pdf, report: ReportDocument): void {
  drawScope(doc, report);
  if (report.sections.length === 0) {
    drawNote(doc, report.emptyMessage);
    return;
  }
  report.sections.forEach((section) => {
    drawSection(doc, section);
  });
  if (report.legend) {
    drawLegend(doc, report.legend);
  }
}

export function renderReportPdf(report: ReportDocument): Promise<Buffer> {
  const doc = createReportPdf(report);
  const bytes = collectBytes(doc);
  drawBody(doc, report);
  drawFooters(doc, report);
  doc.end();
  return bytes;
}
