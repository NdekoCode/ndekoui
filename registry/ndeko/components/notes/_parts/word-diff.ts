import { wordsOf } from '@/registry/ndeko/lib/words';

export type DiffWord = {
  text: string;
  change: 'kept' | 'added' | 'removed';
};

function commonLengthsOf(older: readonly string[], newer: readonly string[]) {
  const lengths = Array.from({ length: older.length + 1 }, () =>
    new Array<number>(newer.length + 1).fill(0)
  );
  for (let row = older.length - 1; row >= 0; row -= 1) {
    for (let column = newer.length - 1; column >= 0; column -= 1) {
      if (older[row] === newer[column]) {
        lengths[row][column] = lengths[row + 1][column + 1] + 1;
        continue;
      }
      const below = lengths[row + 1][column];
      const beside = lengths[row][column + 1];
      lengths[row][column] = Math.max(below, beside);
    }
  }
  return lengths;
}

export function diffOf(olderText: string, newerText: string) {
  const older = wordsOf(olderText);
  const newer = wordsOf(newerText);
  const lengths = commonLengthsOf(older, newer);
  const words: DiffWord[] = [];
  let row = 0;
  let column = 0;
  while (row < older.length && column < newer.length) {
    if (older[row] === newer[column]) {
      words.push({ text: newer[column], change: 'kept' });
      row += 1;
      column += 1;
      continue;
    }
    const dropsOlder = lengths[row + 1][column] >= lengths[row][column + 1];
    if (dropsOlder) {
      words.push({ text: older[row], change: 'removed' });
      row += 1;
      continue;
    }
    words.push({ text: newer[column], change: 'added' });
    column += 1;
  }
  for (const text of older.slice(row)) {
    words.push({ text, change: 'removed' });
  }
  for (const text of newer.slice(column)) {
    words.push({ text, change: 'added' });
  }
  return words;
}
