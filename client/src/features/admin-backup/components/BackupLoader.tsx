import type { ReactElement } from 'react';
import { NoPermission } from '@/features/admin-shell/components/NoPermission';
import { requireCurrentUser } from '@/lib/auth/current-user';
import { hasPermission } from '@/lib/auth/permissions';
import { BACKUP_DEFINITIONS } from '../lib/backup-definitions';
import { describeBackupStatus } from '../lib/backup-messages';
import { getBackupStatuses } from '../services/get-backup-statuses';
import { BackupCard } from './BackupCard';

export async function BackupLoader(): Promise<ReactElement> {
  const user = await requireCurrentUser();
  if (!hasPermission(user, 'backup:manage')) {
    return <NoPermission action="gerar o backup dos dados do site" />;
  }
  const statuses = await getBackupStatuses();
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {BACKUP_DEFINITIONS.map((definition) => (
        <BackupCard
          key={definition.entity}
          definition={definition}
          statusText={describeBackupStatus(
            statuses.find((status) => status.entity === definition.entity),
          )}
        />
      ))}
    </div>
  );
}
