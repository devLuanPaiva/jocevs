import { describe, expect, it } from 'vitest';
import { runConcurrently } from './run-concurrently';

describe('runConcurrently', () => {
  it('works every item once, never more than the limit at the same time', async () => {
    let active = 0;
    let highest = 0;
    const worked: number[] = [];

    await runConcurrently([1, 2, 3, 4, 5, 6, 7], 3, async (item) => {
      active += 1;
      highest = Math.max(highest, active);
      await Promise.resolve();
      await Promise.resolve();
      worked.push(item);
      active -= 1;
    });

    expect(worked.sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(highest).toBe(3);
  });

  it('still works items that are falsy values', async () => {
    const worked: number[] = [];

    await runConcurrently([0, 1], 2, (item) => {
      worked.push(item);
      return Promise.resolve();
    });

    expect(worked.sort()).toEqual([0, 1]);
  });
});
