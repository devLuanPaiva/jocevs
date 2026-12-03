'use server';

import { ADMIN_MATCHES_PATH } from '@/features/admin-shell/lib/admin-sections';
import { redirectToSuccess } from '@/features/admin-shell/lib/redirect-to-success';
import { parseImportRows } from '@/features/admin-team-import/lib/parse-import-rows';
import { refreshChampionshipData } from '@/features/admin-teams/lib/refresh-championship-data';
import { submitAdminRequest } from '@/lib/api/submit-admin-request';
import type { FormErrorState } from '@/lib/forms/form-errors';
import { readText } from '@/lib/forms/form-data';

const UNREADABLE_ROWS: FormErrorState = {
  errorMessage: 'Não foi possível ler as partidas do arquivo. Escolha o arquivo novamente.',
  errorField: null,
};

export async function importMatchesAction(
  _previousState: FormErrorState,
  formData: FormData,
): Promise<FormErrorState> {
  const rows = parseImportRows(readText(formData, 'rows'));
  if (!rows) {
    return UNREADABLE_ROWS;
  }
  const failure = await submitAdminRequest('/match-imports', { method: 'POST', body: { rows } });
  if (failure) {
    return failure;
  }
  refreshChampionshipData();
  redirectToSuccess('matches-imported', ADMIN_MATCHES_PATH);
}
