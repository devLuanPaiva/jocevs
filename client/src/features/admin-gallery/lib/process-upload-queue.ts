import type { FormErrorState } from '@/lib/forms/form-errors';
import type { UploadItem } from '../types';

const PHOTO_FIELD = 'file';
const UNEXPECTED_FAILURE = 'Não foi possível enviar esta foto. Tente novamente.';
const RESIZE_ERROR_NAME = 'ImageResizeError';

export const UPLOAD_CONCURRENCY = 4;
export const MAX_UPLOAD_ATTEMPTS = 3;
export const RETRY_DELAY_IN_MILLISECONDS = 1000;

export interface QueueEntry {
  id: number;
  file: File;
}

export interface UploadQueueDependencies {
  resize: (file: File) => Promise<File>;
  upload: (formData: FormData) => Promise<FormErrorState>;
  onChange: (id: number, changes: Pick<UploadItem, 'status' | 'message'>) => void;
  wait: (milliseconds: number) => Promise<void>;
}

export function waitMilliseconds(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function sendWithRetry(
  formData: FormData,
  dependencies: UploadQueueDependencies,
  attempt = 1,
): Promise<string | null> {
  try {
    return (await dependencies.upload(formData)).errorMessage;
  } catch {
    if (attempt >= MAX_UPLOAD_ATTEMPTS) {
      return UNEXPECTED_FAILURE;
    }
    await dependencies.wait(RETRY_DELAY_IN_MILLISECONDS * attempt);
    return sendWithRetry(formData, dependencies, attempt + 1);
  }
}

async function readFailure(
  file: File,
  dependencies: UploadQueueDependencies,
): Promise<string | null> {
  try {
    const formData = new FormData();
    formData.set(PHOTO_FIELD, await dependencies.resize(file));
    return await sendWithRetry(formData, dependencies);
  } catch (error) {
    return error instanceof Error && error.name === RESIZE_ERROR_NAME
      ? error.message
      : UNEXPECTED_FAILURE;
  }
}

async function processOne(
  { id, file }: QueueEntry,
  dependencies: UploadQueueDependencies,
): Promise<void> {
  dependencies.onChange(id, { status: 'uploading', message: null });
  const failure = await readFailure(file, dependencies);
  dependencies.onChange(
    id,
    failure ? { status: 'failed', message: failure } : { status: 'done', message: null },
  );
}

async function drain(pending: QueueEntry[], dependencies: UploadQueueDependencies): Promise<void> {
  const entry = pending.shift();
  if (!entry) {
    return;
  }
  await processOne(entry, dependencies);
  await drain(pending, dependencies);
}

export async function processUploadQueue(
  entries: QueueEntry[],
  dependencies: UploadQueueDependencies,
): Promise<void> {
  const pending = [...entries];
  const workers = Math.min(UPLOAD_CONCURRENCY, pending.length);
  await Promise.all(Array.from({ length: workers }, () => drain(pending, dependencies)));
}
