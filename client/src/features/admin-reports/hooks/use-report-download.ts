'use client';

import { useState } from 'react';
import { fileNameFromDisposition } from '../lib/report-paths';

const FALLBACK_FILE_NAME = 'relatorio.pdf';
const GENERIC_ERROR = 'Não foi possível gerar o relatório. Tente novamente.';

interface ReportDownload {
  errorMessage: string | null;
  download: (path: string) => Promise<void>;
}

async function readErrorDetail(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  const detail = (body as { detail?: unknown } | null)?.detail;
  return typeof detail === 'string' ? detail : GENERIC_ERROR;
}

async function saveFile(response: Response): Promise<void> {
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = fileNameFromDisposition(
    response.headers.get('Content-Disposition'),
    FALLBACK_FILE_NAME,
  );
  link.click();
  URL.revokeObjectURL(url);
}

export function useReportDownload(): ReportDownload {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function download(path: string): Promise<void> {
    setErrorMessage(null);
    const response = await fetch(path).catch(() => null);
    if (!response?.ok) {
      setErrorMessage(response ? await readErrorDetail(response) : GENERIC_ERROR);
      return;
    }
    await saveFile(response);
  }

  return { errorMessage, download };
}
