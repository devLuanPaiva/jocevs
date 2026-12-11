import { describe, expect, it, vi } from 'vitest';
import type { FormErrorState } from '@/lib/forms/form-errors';
import { DELETION_CONCURRENCY, processDeletionQueue } from './process-deletion-queue';

const OK: FormErrorState = { errorMessage: null, errorField: null };
const UNEXPECTED_FAILURE = 'Não foi possível excluir esta foto. Tente novamente.';

type Remove = (photoId: string) => Promise<FormErrorState>;

async function run(
  photoIds: string[],
  remove: Remove,
): Promise<{ statuses: Map<string, string>; messages: Map<string, string | null> }> {
  const statuses = new Map<string, string>();
  const messages = new Map<string, string | null>();
  await processDeletionQueue(photoIds, {
    remove,
    onChange: (id, { status, message }) => {
      statuses.set(id, status);
      messages.set(id, message);
    },
  });
  return { statuses, messages };
}

describe('processDeletionQueue', () => {
  it('deletes every photo one request each, never more than the concurrency limit at once', async () => {
    let active = 0;
    let highest = 0;
    const remove = vi.fn<Remove>(async () => {
      active += 1;
      highest = Math.max(highest, active);
      await Promise.resolve();
      await Promise.resolve();
      active -= 1;
      return OK;
    });
    const photoIds = Array.from({ length: 10 }, (_, index) => `photo-${index}`);

    const { statuses } = await run(photoIds, remove);

    expect(remove.mock.calls.map(([id]) => id).sort()).toEqual([...photoIds].sort());
    expect([...statuses.values()]).toEqual(Array(10).fill('done'));
    expect(highest).toBe(DELETION_CONCURRENCY);
  });

  it('shows the api message for a refused photo and still deletes the rest', async () => {
    const remove = vi
      .fn<Remove>()
      .mockResolvedValueOnce({ errorMessage: 'Foto não encontrada.', errorField: 'id' })
      .mockResolvedValue(OK);

    const { statuses, messages } = await run(['a', 'b', 'c'], remove);

    expect(remove).toHaveBeenCalledTimes(3);
    expect(statuses.get('a')).toBe('failed');
    expect(messages.get('a')).toBe('Foto não encontrada.');
    expect([statuses.get('b'), statuses.get('c')]).toEqual(['done', 'done']);
  });

  it('fails only the photo whose request broke, with a generic message', async () => {
    const remove = vi
      .fn<Remove>()
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValue(OK);

    const { statuses, messages } = await run(['a', 'b'], remove);

    expect(statuses.get('a')).toBe('failed');
    expect(messages.get('a')).toBe(UNEXPECTED_FAILURE);
    expect(statuses.get('b')).toBe('done');
  });

  it('does nothing for an empty queue', async () => {
    const remove = vi.fn<Remove>();

    await run([], remove);

    expect(remove).not.toHaveBeenCalled();
  });
});
