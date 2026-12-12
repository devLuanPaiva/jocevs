async function drain<T>(pending: T[], work: (item: T) => Promise<void>): Promise<void> {
  const item = pending.shift();
  if (item === undefined) {
    return;
  }
  await work(item);
  await drain(pending, work);
}

export async function runConcurrently<T>(
  items: T[],
  concurrency: number,
  work: (item: T) => Promise<void>,
): Promise<void> {
  const pending = [...items];
  const workers = Math.min(concurrency, pending.length);
  await Promise.all(Array.from({ length: workers }, () => drain(pending, work)));
}
