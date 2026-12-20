import type { Metadata } from 'next';
import { Suspense, type ReactElement } from 'react';
import { BackupLoader } from '@/features/admin-backup/components/BackupLoader';
import { AdminLinksSkeleton } from '@/features/admin-shell/components/loading/AdminSkeletons';

export const metadata: Metadata = { title: 'Backup' };

export default function AdminBackupPage(): ReactElement {
  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Backup</h1>
        <p className="text-sm text-admin-muted">
          Salve no S3 uma cópia dos dados exibidos no site. Enquanto a API estiver desligada, o site
          mostra o último backup de cada item. Refaça o backup sempre que algo mudar.
        </p>
      </header>
      <Suspense fallback={<AdminLinksSkeleton label="Carregando backups" />}>
        <BackupLoader />
      </Suspense>
    </>
  );
}
