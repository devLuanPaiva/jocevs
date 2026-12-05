'use server';

import { revalidatePath } from 'next/cache';
import { submitAdminRequest } from '@/lib/api/submit-admin-request';
import { copyFileField } from '@/lib/forms/form-data';
import { INITIAL_FORM_ERROR_STATE, type FormErrorState } from '@/lib/forms/form-errors';
import type { LoadedItems } from '@/lib/pagination/load-more';
import { subEventPhotosApiPath } from '../lib/photos-api-path';
import { toGridPage } from '../lib/to-grid-photos';
import { getSubEventPhotoPage } from '../services/get-gallery-data';
import type { GridPhoto } from '../types';

const PHOTO_FIELD = 'file';

async function finishRequest(failure: FormErrorState | null): Promise<FormErrorState> {
  if (failure) {
    return failure;
  }
  revalidatePath('/admin', 'layout');
  return INITIAL_FORM_ERROR_STATE;
}

export async function uploadSubEventPhotoAction(
  subEventId: string,
  formData: FormData,
): Promise<FormErrorState> {
  const failure = await submitAdminRequest(subEventPhotosApiPath(subEventId), {
    method: 'POST',
    body: copyFileField(formData, PHOTO_FIELD),
  });
  return failure ?? INITIAL_FORM_ERROR_STATE;
}

export async function deletePhotoAction(photoId: string): Promise<FormErrorState> {
  return finishRequest(
    await submitAdminRequest(`/photos/${encodeURIComponent(photoId)}`, { method: 'DELETE' }),
  );
}

export async function reorderPhotosAction(photoIds: string[]): Promise<FormErrorState> {
  return finishRequest(
    await submitAdminRequest('/photos/order', { method: 'PUT', body: { photoIds } }),
  );
}

export async function loadMorePhotosAction(
  subEventId: string,
  offset: number,
): Promise<LoadedItems<GridPhoto> | null> {
  try {
    return toGridPage(await getSubEventPhotoPage(subEventId, offset));
  } catch {
    return null;
  }
}
