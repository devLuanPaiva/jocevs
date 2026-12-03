import type { ReactElement } from 'react';
import { NoPermission } from '@/features/admin-shell/components/NoPermission';
import { requireCurrentUser } from '@/lib/auth/current-user';
import { hasPermission } from '@/lib/auth/permissions';
import { getMatchImportCategories } from '../services/get-match-import-categories';
import { MatchImportForm } from './MatchImportForm';
import { MatchImportFormatHelp } from './MatchImportFormatHelp';

export async function MatchImportLoader(): Promise<ReactElement> {
  const user = await requireCurrentUser();
  if (!hasPermission(user, 'match:create')) {
    return <NoPermission action="cadastrar partidas" />;
  }
  return (
    <>
      <MatchImportFormatHelp />
      <MatchImportForm categories={await getMatchImportCategories()} />
    </>
  );
}
