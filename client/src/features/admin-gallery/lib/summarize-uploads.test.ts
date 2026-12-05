import { describe, expect, it } from 'vitest';
import type { UploadItem, UploadStatus } from '../types';
import { describeUploadSummary, summarizeUploads } from './summarize-uploads';

function items(statuses: UploadStatus[]): UploadItem[] {
  return statuses.map((status, id) => ({ id, name: `photo-${id}.jpg`, status, message: null }));
}

describe('summarizeUploads', () => {
  it('counts the finished and the failed photos out of the whole batch', () => {
    const summary = summarizeUploads(items(['done', 'done', 'failed', 'uploading', 'waiting']));

    expect(summary).toEqual({ total: 5, done: 2, failed: 1 });
  });
});

describe('describeUploadSummary', () => {
  it.each([
    [{ total: 1000, done: 412, failed: 0 }, '412 de 1000 fotos enviadas'],
    [{ total: 1, done: 0, failed: 0 }, '0 de 1 foto enviada'],
    [{ total: 10, done: 8, failed: 1 }, '8 de 10 fotos enviadas · 1 falhou'],
    [{ total: 10, done: 7, failed: 3 }, '7 de 10 fotos enviadas · 3 falharam'],
  ])('describes %j as "%s"', (summary, expected) => {
    expect(describeUploadSummary(summary)).toBe(expected);
  });
});
