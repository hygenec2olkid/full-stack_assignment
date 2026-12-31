import { merge } from './merge';

describe('merge', () => {
  it.each([
    ['interleaved values', [9, 6, 3], [0, 4, 7], [0, 1, 5, 8], [0, 0, 1, 3, 4, 5, 6, 7, 8, 9]],
    ['duplicates', [2, 2, 1], [0, 2], [1, 2], [0, 1, 1, 2, 2, 2, 2]],
    ['different lengths', [5], [0, 1, 2, 3], [10, 20], [0, 1, 2, 3, 5, 10, 20]],
    ['negatives in collection_1', [1, -1, -3], [0], [2], [-3, -1, 0, 1, 2]],
    ['only collection_1', [3, 2, 1], [], [], [1, 2, 3]],
    ['only collection_2', [], [0, 1], [], [0, 1]],
    ['only collection_3', [], [], [0, 1], [0, 1]],
    ['all empty', [], [], [], []],
  ])('merges %s', (_name, c1, c2, c3, expected) => {
    expect(merge(c1, c2, c3)).toEqual(expected);
  });

  it('does not modify its inputs', () => {
    const c1 = [3, 1];
    const c2 = [0, 2];
    const c3 = [4];
    merge(c1, c2, c3);
    expect([c1, c2, c3]).toEqual([[3, 1], [0, 2], [4]]);
  });
});
