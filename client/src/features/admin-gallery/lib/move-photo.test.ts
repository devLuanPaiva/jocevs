import { describe, expect, it } from 'vitest';
import { movePhoto, movePhotoOver } from './move-photo';

describe('movePhotoOver', () => {
  const ids = ['a', 'b', 'c', 'd'];

  it('puts the dragged photo in the place of the one it was dropped on, going forward', () => {
    expect(movePhotoOver(ids, 'a', 'c')).toEqual(['b', 'c', 'a', 'd']);
  });

  it('puts the dragged photo in the place of the one it was dropped on, going back', () => {
    expect(movePhotoOver(ids, 'd', 'a')).toEqual(['d', 'a', 'b', 'c']);
  });

  it('keeps the order when dropped on itself or on a photo that is not on the screen', () => {
    expect(movePhotoOver(ids, 'b', 'b')).toEqual(ids);
    expect(movePhotoOver(ids, 'b', 'zzz')).toEqual(ids);
  });
});

describe('movePhoto', () => {
  const ids = ['a', 'b', 'c', 'd'];

  it('moves a photo one place later', () => {
    expect(movePhoto(ids, 1, 1)).toEqual(['a', 'c', 'b', 'd']);
  });

  it('moves a photo one place earlier', () => {
    expect(movePhoto(ids, 2, -1)).toEqual(['a', 'c', 'b', 'd']);
  });

  it('keeps the order when the photo is already at the edge', () => {
    expect(movePhoto(ids, 0, -1)).toEqual(ids);
    expect(movePhoto(ids, 3, 1)).toEqual(ids);
  });

  it('keeps the order for a position that does not exist', () => {
    expect(movePhoto(ids, 9, -1)).toEqual(ids);
  });

  it('does not change the list it receives', () => {
    movePhoto(ids, 0, 1);

    expect(ids).toEqual(['a', 'b', 'c', 'd']);
  });
});
