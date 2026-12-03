import type { Metadata } from 'next';
import { Suspense, type ReactElement } from 'react';
import { AdminFormSkeleton } from '@/features/admin-shell/components/loading/AdminSkeletons';
import { MatchImportLoader } from '@/features/admin-match-import/components/MatchImportLoader';

export const metadata: Metadata = { title: 'Importar partidas' };

export default function MatchImportRoute(): ReactElement {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Importar partidas</h1>
        <p className="text-sm text-admin-muted">
          Envie um CSV com os jogos da fase de grupos, confira os times e cadastre tudo de uma vez.
        </p>
      </header>
      <Suspense fallback={<AdminFormSkeleton label="Carregando o formulário de importação" />}>
        <MatchImportLoader />
      </Suspense>
    </>
  );
}
