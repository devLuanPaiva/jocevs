import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { FormErrorState } from '@/lib/forms/form-errors';
import { resizeForUpload } from '@/lib/images/resize-for-upload';
import { processUploadQueue, waitMilliseconds, type QueueEntry } from '../lib/process-upload-queue';
import type { UploadItem } from '../types';
import { useWarnBeforeLeaving } from './use-warn-before-leaving';

type UploadAction = (formData: FormData) => Promise<FormErrorState>;

interface PhotoUploadQueue {
  items: UploadItem[];
  isRunning: boolean;
  start: (files: File[]) => void;
  retryFailed: () => void;
}

function toWaitingItem({ id, file }: QueueEntry): UploadItem {
  return { id, name: file.name, status: 'waiting', message: null };
}

function resetFailed(item: UploadItem): UploadItem {
  return item.status === 'failed' ? { ...item, status: 'waiting', message: null } : item;
}

export function usePhotoUploadQueue(upload: UploadAction): PhotoUploadQueue {
  const router = useRouter();
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const filesById = useRef(new Map<number, File>());
  useWarnBeforeLeaving(isRunning);

  const update = (id: number, changes: Pick<UploadItem, 'status' | 'message'>): void => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  };

  const run = (entries: QueueEntry[]): void => {
    setIsRunning(true);
    void processUploadQueue(entries, {
      resize: resizeForUpload,
      upload,
      onChange: update,
      wait: waitMilliseconds,
    }).finally(() => {
      setIsRunning(false);
      router.refresh();
    });
  };

  const start = (files: File[]): void => {
    const entries = files.map((file, id) => ({ id, file }));
    filesById.current = new Map(entries.map(({ id, file }) => [id, file]));
    setItems(entries.map(toWaitingItem));
    run(entries);
  };

  const retryFailed = (): void => {
    const entries = items.flatMap(({ id, status }) => {
      const file = filesById.current.get(id);
      return status === 'failed' && file ? [{ id, file }] : [];
    });
    setItems((current) => current.map(resetFailed));
    run(entries);
  };

  return { items, isRunning, start, retryFailed };
}
