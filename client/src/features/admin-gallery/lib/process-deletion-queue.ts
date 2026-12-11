import type { FormErrorState } from '@/lib/forms/form-errors';
import { runConcurrently } from '@/lib/queue/run-concurrently';
import type { DeletionItem } from '../types';

const UNEXPECTED_FAILURE = 'Não foi possível excluir esta foto. Tente novamente.';

export const DELETION_CONCURRENCY = 4;

export interface DeletionQueueDependencies {
  remove: (photoId: string) => Promise<FormErrorState>;
  onChange: (id: string, changes: Pick<DeletionItem, 'status' | 'message'>) => void;
}

async function readFailure(
  photoId: string,
  { remove }: DeletionQueueDependencies,
): Promise<string | null> {
  try {
    return (await remove(photoId)).errorMessage;
  } catch {
    return UNEXPECTED_FAILURE;
  }
}

async function processOne(photoId: string, dependencies: DeletionQueueDependencies): Promise<void> {
  dependencies.onChange(photoId, { status: 'deleting', message: null });
  const failure = await readFailure(photoId, dependencies);
  dependencies.onChange(
    photoId,
    failure ? { status: 'failed', message: failure } : { status: 'done', message: null },
  );
}

export function processDeletionQueue(
  photoIds: string[],
  dependencies: DeletionQueueDependencies,
): Promise<void> {
  return runConcurrently(photoIds, DELETION_CONCURRENCY, (photoId) =>
    processOne(photoId, dependencies),
  );
}
