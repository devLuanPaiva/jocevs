import { describe, expect, it } from 'vitest';
import { photoCountLabel, photosShownLabel } from './photo-count-label';

describe('photoCountLabel', () => {
  it.each([
    { count: 0, label: 'Sem fotos' },
    { count: 1, label: '1 foto' },
    { count: 2, label: '2 fotos' },
    { count: 120, label: '120 fotos' },
  ])('says "$label" for $count', ({ count, label }) => {
    expect(photoCountLabel(count)).toBe(label);
  });
});

describe('photosShownLabel', () => {
  it('tells how many of the photos are on the screen', () => {
    expect(photosShownLabel(100, 1000)).toBe('Mostrando 100 de 1000 fotos');
  });
});
