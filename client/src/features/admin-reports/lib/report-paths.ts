import type { ReportDefinition, ReportKind } from './report-kinds';

export const CATEGORIES_PARAM = 'categorias';
const LIST_SEPARATOR = ',';

export interface ReportDownloadRequest {
  kind: ReportKind;
  selectedIds: string[];
  allIds: string[];
}

function coversEverything({ selectedIds, allIds }: ReportDownloadRequest): boolean {
  return allIds.every((id) => selectedIds.includes(id));
}

export function reportDownloadPath(request: ReportDownloadRequest): string {
  const path = `/admin/relatorios/${request.kind}`;
  if (coversEverything(request)) {
    return path;
  }
  const query = new URLSearchParams({
    [CATEGORIES_PARAM]: request.selectedIds.join(LIST_SEPARATOR),
  });
  return `${path}?${query.toString()}`;
}

export function reportApiPath(
  definition: ReportDefinition,
  editionId: string,
  categories: string | null,
): string {
  const query = new URLSearchParams({ editionId });
  if (categories) {
    query.set('categoryIds', categories);
  }
  return `${definition.apiPath}?${query.toString()}`;
}

const FILE_NAME_PATTERN = /filename="?([^";]+)"?/i;

export function fileNameFromDisposition(header: string | null, fallback: string): string {
  return header?.match(FILE_NAME_PATTERN)?.[1] ?? fallback;
}
