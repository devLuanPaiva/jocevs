import { useState } from 'react';
import type { FormErrorState } from '@/lib/forms/form-errors';
import { processDeletionQueue } from '../lib/process-deletion-queue';
import type { DeletionItem } from '../types';
import { useWarnBeforeLeaving } from './use-warn-before-leaving';

type RemovePhoto = (photoId: string) => Promise<FormErrorState>;

export interface PhotoDeletionQueue {
  items: DeletionItem[];
  isRunning: boolean;
  start: (photoIds: string[]) => void;
  retryFailed: () => void;
}

function toWaitingItem(id: string): DeletionItem {
  return { id, status: 'waiting', message: null };
}

function resetFailed(item: DeletionItem): DeletionItem {
  return item.status === 'failed' ? toWaitingItem(item.id) : item;
}

export function usePhotoDeletionQueue(remove: RemovePhoto): PhotoDeletionQueue {
  const [items, setItems] = useState<DeletionItem[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  useWarnBeforeLeaving(isRunning);

  const update = (id: string, changes: Pick<DeletionItem, 'status' | 'message'>): void => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  };

  const run = (photoIds: string[]): void => {
    setIsRunning(true);
    void processDeletionQueue(photoIds, { remove, onChange: update }).finally(() => {
      setIsRunning(false);
    });
  };

  const start = (photoIds: string[]): void => {
    setItems(photoIds.map(toWaitingItem));
    run(photoIds);
  };

  const retryFailed = (): void => {
    const failedIds = items.filter(({ status }) => status === 'failed').map(({ id }) => id);
    setItems((current) => current.map(resetFailed));
    run(failedIds);
  };

  return { items, isRunning, start, retryFailed };
}
