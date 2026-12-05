import { useState } from 'react';
import type { FormErrorState } from '@/lib/forms/form-errors';
import { resizeForUpload } from '@/lib/images/resize-for-upload';
import { processUploadQueue, waitMilliseconds, type QueueEntry } from '../lib/process-upload-queue';
import type { UploadItem } from '../types';

type UploadAction = (formData: FormData) => Promise<FormErrorState>;

interface PhotoUploadQueue {
  items: UploadItem[];
  isRunning: boolean;
  start: (files: File[]) => void;
}

function toWaitingItem({ id, file }: QueueEntry): UploadItem {
  return { id, name: file.name, status: 'waiting', message: null };
}

export function usePhotoUploadQueue(upload: UploadAction): PhotoUploadQueue {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const update = (id: number, changes: Pick<UploadItem, 'status' | 'message'>): void => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  };

  const start = (files: File[]): void => {
    const entries = files.map((file, id) => ({ id, file }));
    setItems(entries.map(toWaitingItem));
    setIsRunning(true);
    void processUploadQueue(entries, {
      resize: resizeForUpload,
      upload,
      onChange: update,
      wait: waitMilliseconds,
    }).finally(() => setIsRunning(false));
  };

  return { items, isRunning, start };
}
