import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FormErrorState } from '@/lib/forms/form-errors';
import { usePhotoUploadQueue } from './use-photo-upload-queue';

const refresh = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));
vi.mock('@/lib/images/resize-for-upload', () => ({
  resizeForUpload: (file: File): Promise<File> => Promise.resolve(file),
}));

const OK: FormErrorState = { errorMessage: null, errorField: null };
const REFUSED: FormErrorState = { errorMessage: 'Foto inválida.', errorField: 'file' };

function photo(name: string): File {
  return new File(['image'], name, { type: 'image/jpeg' });
}

function uploadedName(formData: FormData): string | null {
  const file = formData.get('file');
  return file instanceof File ? file.name : null;
}

describe('usePhotoUploadQueue', () => {
  beforeEach(() => {
    refresh.mockClear();
  });

  it('sends again only the photos that failed and refreshes the page after each run', async () => {
    let refuseSecondPhoto = true;
    const sent: (string | null)[] = [];
    const upload = vi.fn((formData: FormData): Promise<FormErrorState> => {
      const name = uploadedName(formData);
      sent.push(name);
      const refused = name === 'second.jpg' && refuseSecondPhoto;
      return Promise.resolve(refused ? REFUSED : OK);
    });
    const { result } = renderHook(() => usePhotoUploadQueue(upload));

    act(() => result.current.start([photo('first.jpg'), photo('second.jpg')]));
    await waitFor(() => expect(result.current.isRunning).toBe(false));
    expect(result.current.items.map(({ status }) => status)).toEqual(['done', 'failed']);

    refuseSecondPhoto = false;
    act(() => result.current.retryFailed());
    await waitFor(() => expect(result.current.isRunning).toBe(false));

    expect(sent).toEqual(['first.jpg', 'second.jpg', 'second.jpg']);
    expect(result.current.items.map(({ status }) => status)).toEqual(['done', 'done']);
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it('starts a new batch from scratch when more photos are chosen', async () => {
    const upload = vi.fn((): Promise<FormErrorState> => Promise.resolve(OK));
    const { result } = renderHook(() => usePhotoUploadQueue(upload));

    act(() => result.current.start([photo('a.jpg')]));
    await waitFor(() => expect(result.current.isRunning).toBe(false));
    act(() => result.current.start([photo('b.jpg'), photo('c.jpg')]));
    await waitFor(() => expect(result.current.isRunning).toBe(false));

    expect(result.current.items.map(({ name }) => name)).toEqual(['b.jpg', 'c.jpg']);
  });
});
