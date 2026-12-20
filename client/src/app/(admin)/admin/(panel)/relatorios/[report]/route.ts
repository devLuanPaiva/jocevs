import type { NextRequest } from 'next/server';
import { findReportDefinition } from '@/features/admin-reports/lib/report-kinds';
import { CATEGORIES_PARAM } from '@/features/admin-reports/lib/report-paths';
import {
  fetchReportPdf,
  reportErrorResponse,
} from '@/features/admin-reports/services/fetch-report-pdf';

const NOT_FOUND_STATUS = 404;

interface ReportRouteContext {
  params: Promise<{ report: string }>;
}

export async function GET(request: NextRequest, context: ReportRouteContext): Promise<Response> {
  const definition = findReportDefinition((await context.params).report);
  if (!definition) {
    return reportErrorResponse(NOT_FOUND_STATUS, 'Relatório não encontrado.');
  }
  return fetchReportPdf({
    definition,
    categories: request.nextUrl.searchParams.get(CATEGORIES_PARAM),
  });
}
