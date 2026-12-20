'use server';

import { revalidatePath } from 'next/cache';
import { ADMIN_BACKUP_PATH } from '@/features/admin-shell/lib/admin-sections';
import type { Edition } from '@/features/schedule/types';
import { requestAdminResult } from '@/lib/api/submit-admin-request';
import { fetchApiPage } from '@/lib/api/server-fetch';
import type { BackupEntity } from '@/lib/backup/backup-entity';
import { FESTIVAL_YEAR } from '@/lib/config/festival';
import { describeBackupResult } from '../lib/backup-messages';
import type { BackupActionState, BackupResult } from '../types';

const EDITION_NOT_FOUND: BackupActionState = {
  errorMessage: `A edição de ${FESTIVAL_YEAR} não foi encontrada. Tente de novo em instantes.`,
  savedMessage: null,
};

async function findEditionId(): Promise<string | undefined> {
  const [edition] = await fetchApiPage<Edition>(`/editions?year=${FESTIVAL_YEAR}&limit=1`);
  return edition?.id;
}

export async function createBackupAction(entity: BackupEntity): Promise<BackupActionState> {
  const editionId = await findEditionId().catch(() => undefined);
  if (!editionId) {
    return EDITION_NOT_FOUND;
  }
  const response = await requestAdminResult<BackupResult>('/backups', {
    method: 'POST',
    body: { editionId, entity },
  });
  if (!response.ok) {
    return { errorMessage: response.failure.errorMessage, savedMessage: null };
  }
  revalidatePath(ADMIN_BACKUP_PATH);
  return { errorMessage: null, savedMessage: describeBackupResult(response.result) };
}
