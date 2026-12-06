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
      className="inline-flex min-h-12 shrink-0 items-center rounded-xl bg-brand-600 px-6 font-semibold text-white hover:bg-brand-700"
    >
      Editar dados da partida
    </Link>
  );
}
