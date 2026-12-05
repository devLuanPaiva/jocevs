import { assignSortOrders, isCompleteOrder } from './photo-order.rule';

describe('isCompleteOrder', () => {
  const galleryPhotoIds = ['a', 'b', 'c'];

  it.each([
    { name: 'accepts the same photos in another order', ordered: ['c', 'a', 'b'], expected: true },
    { name: 'refuses a list that leaves a photo out', ordered: ['a', 'b'], expected: false },
    { name: 'refuses a photo from another sub-event', ordered: ['a', 'b', 'x'], expected: false },
    { name: 'refuses a repeated photo', ordered: ['a', 'a', 'b'], expected: false },
    { name: 'refuses extra photos', ordered: ['a', 'b', 'c', 'd'], expected: false },
  ])('$name', ({ ordered, expected }) => {
    expect(isCompleteOrder(ordered, galleryPhotoIds)).toBe(expected);
  });
});

describe('assignSortOrders', () => {
  it.each([
    {
      name: 'hands the same positions to the photos in their new order',
      ordered: ['c', 'a', 'b'],
      current: [0, 1, 2],
      expected: [
        { id: 'c', sortOrder: 0 },
        { id: 'a', sortOrder: 1 },
        { id: 'b', sortOrder: 2 },
      ],
    },
    {
      name: 'keeps the gaps left by deleted photos, so the photos after them never collide',
      ordered: ['b', 'a'],
      current: [0, 3],
      expected: [
        { id: 'b', sortOrder: 0 },
        { id: 'a', sortOrder: 3 },
      ],
    },
    {
      name: 'does not depend on the order the current positions arrive in',
      ordered: ['b', 'a'],
      current: [7, 4],
      expected: [
        { id: 'b', sortOrder: 4 },
        { id: 'a', sortOrder: 7 },
      ],
    },
  ])('$name', ({ ordered, current, expected }) => {
    expect(assignSortOrders(ordered, current)).toEqual(expected);
  });
});
