export type { GalleryPhoto as SubEventPhoto } from '@/features/gallery/types';

export interface GridPhoto {
  id: string;
  url: string;
}

export type DeletionStatus = 'waiting' | 'deleting' | 'done' | 'failed';

export interface DeletionItem {
  id: string;
  status: DeletionStatus;
  message: string | null;
}

export type UploadStatus = 'waiting' | 'uploading' | 'done' | 'failed';

export interface UploadItem {
  id: number;
  name: string;
  status: UploadStatus;
  message: string | null;
}
