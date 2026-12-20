import type { ReactElement } from 'react';
import { NoPermission } from '@/features/admin-shell/components/NoPermission';
import { getAdminCategories } from '@/features/admin-teams/services/get-admin-categories';
import { requireCurrentUser } from '@/lib/auth/current-user';
import { hasPermission } from '@/lib/auth/permissions';
import { REPORT_DEFINITIONS } from '../lib/report-kinds';
import { ReportCard } from './ReportCard';

export async function ReportsLoader(): Promise<ReactElement> {
  const user = await requireCurrentUser();
  if (!hasPermission(user, 'report:download')) {
    return <NoPermission action="baixar relatórios" />;
  }
  const modalities = await getAdminCategories();
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {REPORT_DEFINITIONS.map((definition) => (
        <ReportCard key={definition.kind} definition={definition} modalities={modalities} />
      ))}
    </div>
  );
}
