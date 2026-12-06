import Link from 'next/link';
import type { ReactElement } from 'react';
import { editMatchPath } from '@/features/admin-matches/lib/admin-match-paths';

interface EditMatchDataLinkProps {
  categoryId: string;
  matchId: string;
}

export function EditMatchDataLink({
  categoryId,
  matchId,
}: Readonly<EditMatchDataLinkProps>): ReactElement {
  return (
    <Link
      href={editMatchPath(categoryId, matchId)}
      className="inline-flex min-h-12 items-center self-start rounded-xl border border-admin-line bg-admin-surface px-6 font-semibold text-brand-700 hover:bg-admin-canvas"
    >
      Editar dados da partida
    </Link>
  );
}
