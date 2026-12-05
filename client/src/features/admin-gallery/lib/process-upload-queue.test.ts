import { describe, expect, it, vi } from 'vitest';
import { ImageResizeError } from '@/lib/images/resize-for-upload';
import type { FormErrorState } from '@/lib/forms/form-errors';
import {
  MAX_UPLOAD_ATTEMPTS,
  processUploadQueue,
  UPLOAD_CONCURRENCY,
  type QueueEntry,
} from './process-upload-queue';

const OK: FormErrorState = { errorMessage: null, errorField: null };
const UNEXPECTED_FAILURE = 'Não foi possível enviar esta foto. Tente novamente.';

type Upload = (formData: FormData) => Promise<FormErrorState>;

function entries(count: number, firstId = 0): QueueEntry[] {
  return Array.from({ length: count }, (_, index) => ({
    id: firstId + index,
    file: new File(['image'], `photo-${index}.jpg`, { type: 'image/jpeg' }),
  }));
}

function run(
  queue: QueueEntry[],
  upload: Upload,
  resize: (file: File) => Promise<File> = (file) => Promise.resolve(file),
): Promise<{ finalStatus: Map<number, string>; messages: Map<number, string | null> }> {
  const finalStatus = new Map<number, string>();
  const messages = new Map<number, string | null>();
  return processUploadQueue(queue, {
    resize,
    upload,
    wait: () => Promise.resolve(),
    onChange: (id, { status, message }) => {
      finalStatus.set(id, status);
      messages.set(id, message);
    },
  }).then(() => ({ finalStatus, messages }));
}

describe('processUploadQueue', () => {
  it('sends every photo, never more than the concurrency limit at once', async () => {
    let active = 0;
    let highest = 0;
    const upload: Upload = async () => {
      active += 1;
      highest = Math.max(highest, active);
      await Promise.resolve();
      await Promise.resolve();
      active -= 1;
      return OK;
    };

    const { finalStatus } = await run(entries(10), upload);

    expect([...finalStatus.values()]).toEqual(Array(10).fill('done'));
    expect(highest).toBe(UPLOAD_CONCURRENCY);
  });

  it('keeps the id it was given for each photo', async () => {
    const { finalStatus } = await run(entries(2, 40), () => Promise.resolve(OK));

    expect([...finalStatus.keys()].sort()).toEqual([40, 41]);
  });

  it('shows the api message for a refused photo and still sends the rest', async () => {
    const upload = vi
      .fn<Upload>()
      .mockResolvedValueOnce({
        errorMessage: 'Envie a imagem em JPG, PNG ou WebP.',
        errorField: 'file',
      })
      .mockResolvedValue(OK);

    const { finalStatus, messages } = await run(entries(3), upload);

    expect(upload).toHaveBeenCalledTimes(3);
    expect(finalStatus.get(0)).toBe('failed');
    expect(messages.get(0)).toBe('Envie a imagem em JPG, PNG ou WebP.');
    expect([finalStatus.get(1), finalStatus.get(2)]).toEqual(['done', 'done']);
  });

  it('does not retry a photo the api refused', async () => {
    const upload = vi
      .fn<Upload>()
      .mockResolvedValue({ errorMessage: 'Foto inválida.', errorField: 'file' });

    await run(entries(1), upload);

    expect(upload).toHaveBeenCalledTimes(1);
  });

  it('fails a photo that cannot be read without calling the api for it', async () => {
    const upload = vi.fn<Upload>().mockResolvedValue(OK);

    const { finalStatus } = await run(entries(1), upload, () =>
      Promise.reject(new ImageResizeError()),
    );

    expect(finalStatus.get(0)).toBe('failed');
    expect(upload).not.toHaveBeenCalled();
  });

  it('sends the photo again when the connection breaks and then recovers', async () => {
    const upload = vi
      .fn<Upload>()
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValue(OK);

    const { finalStatus } = await run(entries(1), upload);

    expect(finalStatus.get(0)).toBe('done');
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it('gives up with a generic message after the attempts run out', async () => {
    const upload = vi.fn<Upload>().mockRejectedValue(new Error('network down'));

    const { finalStatus, messages } = await run(entries(1), upload);

    expect(finalStatus.get(0)).toBe('failed');
    expect(messages.get(0)).toBe(UNEXPECTED_FAILURE);
    expect(upload).toHaveBeenCalledTimes(MAX_UPLOAD_ATTEMPTS);
  });

  it('does nothing for an empty queue', async () => {
    const upload = vi.fn<Upload>();

    await run([], upload);

    expect(upload).not.toHaveBeenCalled();
  });
});
