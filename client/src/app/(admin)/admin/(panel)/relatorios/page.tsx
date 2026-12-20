import type { Metadata } from 'next';
import { Suspense, type ReactElement } from 'react';
import { ReportsLoader } from '@/features/admin-reports/components/ReportsLoader';
import { AdminLinksSkeleton } from '@/features/admin-shell/components/loading/AdminSkeletons';

export const metadata: Metadata = { title: 'Relatórios' };

export default function AdminReportsPage(): ReactElement {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Relatórios</h1>
        <p className="text-sm text-admin-muted">
          Baixe em PDF a tabela de jogos e a classificação dos grupos, completas ou só das
          modalidades e categorias que escolher.
        </p>
      </header>
      <Suspense fallback={<AdminLinksSkeleton label="Carregando relatórios" />}>
        <ReportsLoader />
      </Suspense>
    </>
  );
}
