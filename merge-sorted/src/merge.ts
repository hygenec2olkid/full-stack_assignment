/**
 * Merges three sorted collections into one ascending array in O(n) time.
 * collection_1 is sorted descending; collection_2 and collection_3 ascending.
 */
export function merge(collection_1: number[], collection_2: number[], collection_3: number[]): number[] {
  const result: number[] = [];
  let i = collection_1.length - 1; // descending, so its smallest value is last
  let j = 0;
  let k = 0;

  while (i >= 0 || j < collection_2.length || k < collection_3.length) {
    // An exhausted collection reads as Infinity, so it is never picked.
    const a = collection_1[i] ?? Infinity;
    const b = collection_2[j] ?? Infinity;
    const c = collection_3[k] ?? Infinity;

    if (a <= b && a <= c) {
      result.push(a);
      i--;
    } else if (b <= c) {
      result.push(b);
      j++;
    } else {
      result.push(c);
      k++;
    }
  }

  return result;
}
