# Merge Sorted Collections

`merge(collection_1, collection_2, collection_3)` returns one array sorted ascending, without any sort function.

- `collection_1` is sorted from max to min
- `collection_2` and `collection_3` are sorted from min to max

It reads `collection_1` from the end and the others from the start, always taking the smallest
value. Time is O(n) for n total items.

## Setup

Requires Node.js 20 or later.

```sh
npm install
```

## Run the example

```sh
npm start
```

Edit the arrays in `src/main.ts` to try other input.

## Unit tests

```sh
npm test
```
