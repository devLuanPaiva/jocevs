'use client';

import Link from 'next/link';
import type { ReactElement } from 'react';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { CsvFilePicker } from '@/features/admin-shell/components/CsvFilePicker';
import { ErrorAlert } from '@/features/admin-shell/components/ErrorAlert';
import { ADMIN_CATEGORIES_PATH } from '@/features/admin-shell/lib/admin-sections';
import { useTeamImport } from '../hooks/use-team-import';
import type { ImportCategory } from '../types';
import { TeamImportCategorySection } from './TeamImportCategorySection';

interface TeamImportFormProps {
  categories: ImportCategory[];
}

export function TeamImportForm({ categories }: Readonly<TeamImportFormProps>): ReactElement {
  const controls = useTeamImport(categories);
  const hasProblems = Object.keys(controls.problems).length > 0;

  return (
    <form action={controls.formAction} className="flex flex-col gap-5">
      <CsvFilePicker
        id="team-import-file"
        message={controls.fileMessage}
        onFile={controls.loadFile}
      />
      {controls.sections.map((section) => (
        <TeamImportCategorySection
          key={section.key}
          section={section}
          problems={controls.problems}
          failedKey={controls.failedKey}
          onChange={controls.changeDraft}
          onRemove={controls.removeRow}
        />
      ))}
      <input type="hidden" name="rows" value={controls.payload} />
      {hasProblems ? (
        <ErrorAlert text="Corrija ou remova as linhas destacadas para continuar." />
      ) : null}
      {controls.state.errorMessage ? <ErrorAlert text={controls.state.errorMessage} /> : null}
      <div className="sticky bottom-0 flex gap-3 border-t border-admin-line bg-admin-canvas py-3">
        <Link
          href={ADMIN_CATEGORIES_PATH}
          className="inline-flex min-h-12 items-center rounded-xl border border-admin-line bg-admin-surface px-6 font-semibold hover:border-brand-500"
        >
          Cancelar
        </Link>
        <SubmitButton
          pendingLabel="Cadastrando…"
          className="min-h-12 flex-1 px-6"
          disabled={!controls.canSubmit}
        >
          Cadastrar {controls.drafts.length} times
        </SubmitButton>
      </div>
    </form>
  );
}
