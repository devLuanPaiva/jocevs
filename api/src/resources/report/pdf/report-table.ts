import type { ReportColumn, ReportTable } from '../rules/report-document';
import { contentWidth, type Pdf } from './report-page';
import { COLORS, FONTS, PAGE, TABLE } from './report-theme';

interface TableLayout {
  columns: ReportColumn[];
  widths: number[];
}

interface RowStyle {
  height: number;
  font: string;
  fontSize: number;
  color: string;
}

const HEADER_STYLE: RowStyle = {
  height: TABLE.headerHeight,
  font: FONTS.semibold.name,
  fontSize: TABLE.headerFontSize,
  color: COLORS.white,
};

const BODY_STYLE: RowStyle = {
  height: TABLE.rowHeight,
  font: FONTS.regular.name,
  fontSize: TABLE.bodyFontSize,
  color: COLORS.ink,
};

const CONTINUATION_SUFFIX = ' (continuação)';
const CONTINUATION_HEIGHT = 16;

export function remainingSpace(doc: Pdf): number {
  return doc.page.height - doc.page.margins.bottom - doc.y;
}

export function ensureSpace(doc: Pdf, needed: number): boolean {
  if (remainingSpace(doc) >= needed) {
    return false;
  }
  doc.addPage();
  return true;
}

function layoutOf(doc: Pdf, columns: ReportColumn[]): TableLayout {
  const totalWeight = columns.reduce((total, { weight }) => total + weight, 0);
  const width = contentWidth(doc);
  return { columns, widths: columns.map(({ weight }) => (weight / totalWeight) * width) };
}

function drawCells(
  doc: Pdf,
  layout: TableLayout,
  cells: { texts: string[]; style: RowStyle },
): void {
  const { style } = cells;
  const textY = doc.y + (style.height - style.fontSize * 1.4) / 2 + 1;
  doc.font(style.font).fontSize(style.fontSize).fillColor(style.color);
  let x = PAGE.margin;
  layout.widths.forEach((width, index) => {
    doc.text(cells.texts[index] ?? '', x + TABLE.padding, textY, {
      width: width - TABLE.padding * 2,
      height: style.fontSize * 1.4,
      align: layout.columns[index]?.align ?? 'left',
      ellipsis: true,
    });
    x += width;
  });
}

function drawHeaderRow(doc: Pdf, layout: TableLayout): void {
  const y = doc.y;
  doc.rect(PAGE.margin, y, contentWidth(doc), HEADER_STYLE.height).fill(COLORS.brand);
  drawCells(doc, layout, {
    texts: layout.columns.map(({ header }) => header),
    style: HEADER_STYLE,
  });
  doc.y = y + HEADER_STYLE.height;
}

function drawBodyRow(doc: Pdf, layout: TableLayout, row: { texts: string[]; index: number }): void {
  const y = doc.y;
  const width = contentWidth(doc);
  if (row.index % 2 === 1) {
    doc.rect(PAGE.margin, y, width, BODY_STYLE.height).fill(COLORS.zebra);
  }
  drawCells(doc, layout, { texts: row.texts, style: BODY_STYLE });
  doc.moveTo(PAGE.margin, y + BODY_STYLE.height).lineTo(PAGE.margin + width, y + BODY_STYLE.height);
  doc.lineWidth(0.5).strokeColor(COLORS.line).stroke();
  doc.y = y + BODY_STYLE.height;
}

export function drawLine(doc: Pdf, line: { text: string; height: number }): void {
  const y = doc.y;
  doc.text(line.text, PAGE.margin, y, { width: contentWidth(doc), lineBreak: false });
  doc.y = y + line.height;
}

export function drawContinuation(doc: Pdf, heading: string): void {
  doc.font(FONTS.medium.name).fontSize(8.5).fillColor(COLORS.muted);
  drawLine(doc, { text: `${heading}${CONTINUATION_SUFFIX}`, height: CONTINUATION_HEIGHT });
}

const KEEP_TOGETHER_ROWS = 10;
const MINIMUM_ROWS_ON_PAGE = 2;

export function tableStartHeight(rows: number): number {
  const rowsTogether = rows <= KEEP_TOGETHER_ROWS ? rows : MINIMUM_ROWS_ON_PAGE;
  return TABLE.headerHeight + TABLE.rowHeight * rowsTogether;
}

export function drawTable(doc: Pdf, table: ReportTable, heading: string): void {
  const layout = layoutOf(doc, table.columns);
  drawHeaderRow(doc, layout);
  table.rows.forEach((texts, index) => {
    if (ensureSpace(doc, TABLE.rowHeight)) {
      drawContinuation(doc, table.caption ? `${heading} · ${table.caption}` : heading);
      drawHeaderRow(doc, layout);
    }
    drawBodyRow(doc, layout, { texts, index });
  });
}
