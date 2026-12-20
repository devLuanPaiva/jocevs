import type { Edition } from '@/features/schedule/types';
import { toApiError } from '@/lib/api/api-response';
import { fetchApiPage } from '@/lib/api/server-fetch';
import { readSessionToken } from '@/lib/auth/session-cookie';
import { FESTIVAL_YEAR } from '@/lib/config/festival';
import { getApiBaseUrl } from '@/lib/config/server-env';
import { reportApiPath } from '../lib/report-paths';
import type { ReportDefinition } from '../lib/report-kinds';

const PDF_CONTENT_TYPE = 'application/pdf';
const UNAUTHORIZED_STATUS = 401;
const NOT_FOUND_STATUS = 404;

export interface ReportPdfRequest {
  definition: ReportDefinition;
  categories: string | null;
}

export function reportErrorResponse(status: number, detail: string): Response {
  return Response.json({ detail }, { status });
}

async function findEditionId(): Promise<string | undefined> {
  const [edition] = await fetchApiPage<Edition>(`/editions?year=${FESTIVAL_YEAR}&limit=1`);
  return edition?.id;
}

async function forwardFailure(response: Response): Promise<Response> {
  const body: unknown = await response.json().catch(() => null);
  return reportErrorResponse(response.status, toApiError(response.status, body).details.detail);
}

function forwardPdf(response: Response): Response {
  return new Response(response.body, {
    headers: {
      'Content-Type': PDF_CONTENT_TYPE,
      'Content-Disposition': response.headers.get('Content-Disposition') ?? 'attachment',
      'Cache-Control': 'no-store',
    },
  });
}

export async function fetchReportPdf(request: ReportPdfRequest): Promise<Response> {
  const token = await readSessionToken();
  if (!token) {
    return reportErrorResponse(UNAUTHORIZED_STATUS, 'Sua sessão expirou. Entre novamente.');
  }
  const editionId = await findEditionId();
  if (!editionId) {
    return reportErrorResponse(
      NOT_FOUND_STATUS,
      `A edição de ${FESTIVAL_YEAR} não foi encontrada.`,
    );
  }
  const path = reportApiPath(request.definition, editionId, request.categories);
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    headers: { Accept: PDF_CONTENT_TYPE, Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  return response.ok ? forwardPdf(response) : forwardFailure(response);
}
