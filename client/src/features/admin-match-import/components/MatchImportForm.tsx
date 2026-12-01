'use client';

import Link from 'next/link';
import type { ReactElement } from 'react';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { CsvFilePicker } from '@/features/admin-shell/components/CsvFilePicker';
import { ErrorAlert } from '@/features/admin-shell/components/ErrorAlert';
import { ADMIN_MATCHES_PATH } from '@/features/admin-shell/lib/admin-sections';
import { useMatchImport } from '../hooks/use-match-import';
import type { ImportTeamOption, MatchImportCategory, MatchSection } from '../types';
import { MatchImportCategorySection } from './MatchImportCategorySection';

interface MatchImportFormProps {
  categories: MatchImportCategory[];
}

function teamsOfSection(
  categories: MatchImportCategory[],
  section: MatchSection,
): ImportTeamOption[] {
  const categoryId = section.drafts[0]?.categoryId;
  return categories.find((category) => category.id === categoryId)?.teams ?? [];
}

export function MatchImportForm({ categories }: Readonly<MatchImportFormProps>): ReactElement {
  const controls = useMatchImport(categories);
  const hasProblems = Object.keys(controls.problems).length > 0;

  return (
    <form action={controls.formAction} className="flex flex-col gap-5">
      <CsvFilePicker
        id="match-import-file"
        message={controls.fileMessage}
        onFile={controls.loadFile}
      />
      {controls.sections.map((section) => (
        <MatchImportCategorySection
          key={section.key}
          section={section}
          teams={teamsOfSection(categories, section)}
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
          href={ADMIN_MATCHES_PATH}
          className="inline-flex min-h-12 items-center rounded-xl border border-admin-line bg-admin-surface px-6 font-semibold hover:border-brand-500"
        >
          Cancelar
        </Link>
        <SubmitButton
          pendingLabel="Cadastrando…"
          className="min-h-12 flex-1 px-6"
          disabled={!controls.canSubmit}
        >
          Cadastrar {controls.drafts.length} partidas
        </SubmitButton>
      </div>
    </form>
  );
}
