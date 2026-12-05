import type { ReactElement } from 'react';
import { orNotFound } from '@/lib/api/missing-resource';
import {
  deletePhotoAction,
  loadMorePhotosAction,
  reorderPhotosAction,
  uploadSubEventPhotoAction,
} from '../actions/photo-actions';
import { toGridPage } from '../lib/to-grid-photos';
import { getSubEventPhotoPage } from '../services/get-gallery-data';
import { PhotoGrid } from './PhotoGrid';
import { PhotoUploader } from './PhotoUploader';

interface PhotoManagerProps {
  subEventId: string;
  canManage: boolean;
}

export async function PhotoManager({
  subEventId,
  canManage,
}: Readonly<PhotoManagerProps>): Promise<ReactElement> {
  const firstPage = await orNotFound(getSubEventPhotoPage(subEventId, 0));
  return (
    <>
      <PhotoUploader upload={uploadSubEventPhotoAction.bind(null, subEventId)} />
      <PhotoGrid
        initialPage={toGridPage(firstPage)}
        loadPage={loadMorePhotosAction.bind(null, subEventId)}
        canManage={canManage}
        reorderAction={reorderPhotosAction}
        deleteAction={deletePhotoAction}
      />
    </>
  );
}
