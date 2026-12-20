'use client';

import { useState, type ReactElement } from 'react';
import { AdminCard } from '@/features/admin-shell/components/AdminCard';
import { ErrorAlert } from '@/features/admin-shell/components/ErrorAlert';
import type { ModalityCategories } from '@/features/admin-teams/types';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { useReportDownload } from '../hooks/use-report-download';
import type { ReportDefinition } from '../lib/report-kinds';
import { reportDownloadPath } from '../lib/report-paths';
import { categoryIdsOf } from '../lib/report-selection';
import { CategoryPicker } from './CategoryPicker';

interface ReportCardProps {
  definition: ReportDefinition;
  modalities: ModalityCategories[];
}

export function ReportCard({ definition, modalities }: Readonly<ReportCardProps>): ReactElement {
  const allIds = categoryIdsOf(modalities);
  const [selectedIds, setSelectedIds] = useState(allIds);
  const { errorMessage, download } = useReportDownload();
  const titleId = `report-${definition.kind}-title`;

  async function submit(): Promise<void> {
    await download(reportDownloadPath({ kind: definition.kind, selectedIds, allIds }));
  }

  return (
    <AdminCard titleId={titleId} title={definition.title} description={definition.description}>
      <form action={submit} className="flex flex-col gap-4">
        <CategoryPicker
          modalities={modalities}
          selectedIds={selectedIds}
          onChange={setSelectedIds}
        />
        {errorMessage ? <ErrorAlert text={errorMessage} /> : null}
        <SubmitButton pendingLabel="Gerando PDF…" disabled={selectedIds.length === 0}>
          Baixar PDF
        </SubmitButton>
      </form>
    </AdminCard>
  );
}
