import pdfKit from 'pdfkit';
import type { ReportDocument } from '../rules/report-document';
import { issuedAtLabel } from '../rules/report-labels';
import { COLORS, FONTS, ISSUER, LOGOS, PAGE } from './report-theme';

export type Pdf = PDFKit.PDFDocument;

const TITLE_SIDE_SPACE = 190;
const FOOTER_FONT_SIZE = 7.5;

const PAGE_MARGINS = {
  top: PAGE.contentTop,
  bottom: PAGE.footerSpace,
  left: PAGE.margin,
  right: PAGE.margin,
};

export function contentWidth(doc: Pdf): number {
  return doc.page.width - PAGE.margin * 2;
}

function drawLogos(doc: Pdf): void {
  const right = doc.page.width - PAGE.margin;
  doc.image(LOGOS.jocevs, PAGE.margin, 22, { fit: [130, 56], valign: 'center' });
  doc.image(LOGOS.secretariat, right - 92, 34, { fit: [92, 30], align: 'right', valign: 'center' });
  doc.image(LOGOS.cityHall, right - 200, 30, { fit: [96, 38], align: 'right', valign: 'center' });
}

function drawTitle(doc: Pdf, report: ReportDocument): void {
  const width = contentWidth(doc) - TITLE_SIDE_SPACE * 2;
  const x = PAGE.margin + TITLE_SIDE_SPACE;
  doc.font(FONTS.bold.name).fontSize(17).fillColor(COLORS.brand);
  doc.text(report.title, x, 30, { width, align: 'center', lineBreak: false });
  doc.font(FONTS.medium.name).fontSize(9).fillColor(COLORS.muted);
  doc.text(report.editionName, x, 54, { width, align: 'center', lineBreak: false });
}

function drawHeader(doc: Pdf, report: ReportDocument): void {
  drawLogos(doc);
  drawTitle(doc, report);
  doc
    .moveTo(PAGE.margin, PAGE.headerRuleY)
    .lineTo(doc.page.width - PAGE.margin, PAGE.headerRuleY)
    .lineWidth(1.2)
    .strokeColor(COLORS.brand)
    .stroke();
  doc.x = PAGE.margin;
  doc.y = PAGE.contentTop;
}

function registerFonts(doc: Pdf): void {
  for (const font of Object.values(FONTS)) {
    doc.registerFont(font.name, font.path);
  }
}

export function createReportPdf(report: ReportDocument): Pdf {
  const doc = new pdfKit({
    size: 'A4',
    layout: 'landscape',
    autoFirstPage: false,
    bufferPages: true,
    margins: PAGE_MARGINS,
    info: { Title: report.title, Author: ISSUER, Subject: report.scope },
  });
  registerFonts(doc);
  doc.on('pageAdded', () => {
    drawHeader(doc, report);
  });
  doc.addPage();
  return doc;
}

function drawFooter(doc: Pdf, footer: { left: string; right: string }): void {
  const lineY = doc.page.height - 36;
  doc.page.margins.bottom = 0;
  doc.moveTo(PAGE.margin, lineY).lineTo(doc.page.width - PAGE.margin, lineY);
  doc.lineWidth(0.5).strokeColor(COLORS.line).stroke();
  doc.font(FONTS.regular.name).fontSize(FOOTER_FONT_SIZE).fillColor(COLORS.muted);
  const options = { width: contentWidth(doc), lineBreak: false } as const;
  doc.text(footer.left, PAGE.margin, lineY + 8, { ...options, align: 'left' });
  doc.text(footer.right, PAGE.margin, lineY + 8, { ...options, align: 'right' });
}

export function drawFooters(doc: Pdf, report: ReportDocument): void {
  const { start, count } = doc.bufferedPageRange();
  const left = `Emitido em ${issuedAtLabel(report.issuedAt)} · ${ISSUER}`;
  for (let page = start; page < start + count; page += 1) {
    doc.switchToPage(page);
    drawFooter(doc, { left, right: `Página ${page - start + 1} de ${count}` });
  }
}
