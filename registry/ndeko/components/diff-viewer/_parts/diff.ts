export const OLD_FILE = String.raw`use crate::basket::{Basket, Line};

const FREE_FROM: u32 = 5000;

pub fn delivery_price(basket: &Basket) -> u32 {
    let total = basket.total();
    if total > FREE_FROM {
        return 0;
    }
    450
}

pub fn line_price(line: &Line) -> u32 {
    line.price * line.count
}

pub fn receipt(basket: &Basket) -> String {
    let mut text = String::new();
    for line in &basket.lines {
        text.push_str(&line.name);
        text.push('\n');
    }
    text
}

pub fn count(basket: &Basket) -> usize {
    basket.lines.len()
}`;

export const NEW_FILE = String.raw`use crate::basket::{Basket, Line};
use crate::plan::Plan;

const FREE_FROM: u32 = 4000;

const PRICE: u32 = 450;

pub fn delivery_price(basket: &Basket, plan: Plan) -> u32 {
    let total = basket.total();
    if total >= FREE_FROM || plan.is_weekly() {
        return 0;
    }
    PRICE
}

pub fn line_price(line: &Line) -> u32 {
    line.price * line.count
}

pub fn receipt(basket: &Basket) -> String {
    let mut text = String::new();
    for line in &basket.lines {
        text.push_str(&line.name);
        text.push_str(&format!(" x{}", line.count));
        text.push('\n');
    }
    text
}

pub fn count(basket: &Basket) -> usize {
    basket.lines.len()
}`;

export type Kind = 'same' | 'removed' | 'added';

export type Piece = {
  kind: Kind;
  text: string;
};

/** The length of the longest common part, from each place to the end. */
function commonLengths(before: string[], after: string[]) {
  const lengths = Array.from({ length: before.length + 1 }, () =>
    new Array<number>(after.length + 1).fill(0)
  );
  for (let old = before.length - 1; old >= 0; old -= 1) {
    for (let next = after.length - 1; next >= 0; next -= 1) {
      if (before[old] === after[next]) {
        lengths[old][next] = lengths[old + 1][next + 1] + 1;
        continue;
      }
      lengths[old][next] = Math.max(
        lengths[old + 1][next],
        lengths[old][next + 1]
      );
    }
  }
  return lengths;
}

function piecesBetween(before: string[], after: string[]) {
  const lengths = commonLengths(before, after);
  const pieces: Piece[] = [];
  let old = 0;
  let next = 0;
  while (old < before.length && next < after.length) {
    if (before[old] === after[next]) {
      pieces.push({ kind: 'same', text: before[old] });
      old += 1;
      next += 1;
      continue;
    }
    if (lengths[old + 1][next] >= lengths[old][next + 1]) {
      pieces.push({ kind: 'removed', text: before[old] });
      old += 1;
      continue;
    }
    pieces.push({ kind: 'added', text: after[next] });
    next += 1;
  }
  for (const text of before.slice(old)) {
    pieces.push({ kind: 'removed', text });
  }
  for (const text of after.slice(next)) {
    pieces.push({ kind: 'added', text });
  }
  return pieces;
}

/** Whole words, and every other sign on its own. */
function wordsOf(text: string): string[] {
  return text.match(/[\p{L}\p{N}_]+|[^\p{L}\p{N}_]/gu) ?? [];
}

export function wordPieces(before: string, after: string) {
  return piecesBetween(wordsOf(before), wordsOf(after));
}

export type Line = {
  index: number;
  kind: Kind;
  oldNumber?: number;
  newNumber?: number;
  text: string;
};

export function linesBetween(before: string, after: string) {
  const pieces = piecesBetween(before.split('\n'), after.split('\n'));
  let oldCount = 0;
  let newCount = 0;
  return pieces.map(({ kind, text }, index) => {
    const line: Line = { index, kind, text };
    if (kind !== 'added') {
      oldCount += 1;
      line.oldNumber = oldCount;
    }
    if (kind !== 'removed') {
      newCount += 1;
      line.newNumber = newCount;
    }
    return line;
  });
}

export type Pair = {
  index: number;
  old?: Line;
  new?: Line;
};

/** Puts the lines that replace each other on the same row. */
export function pairsOf(lines: Line[]) {
  const pairs: Pair[] = [];
  let removed: Line[] = [];
  let added: Line[] = [];

  function flush() {
    const count = Math.max(removed.length, added.length);
    for (let row = 0; row < count; row += 1) {
      pairs.push({ index: pairs.length, old: removed[row], new: added[row] });
    }
    removed = [];
    added = [];
  }

  for (const line of lines) {
    if (line.kind === 'removed') {
      removed.push(line);
      continue;
    }
    if (line.kind === 'added') {
      added.push(line);
      continue;
    }
    flush();
    pairs.push({ index: pairs.length, old: line, new: line });
  }
  flush();
  return pairs;
}

export function isChange(pair: Pair) {
  return pair.old?.kind !== 'same';
}

export function countOfKind(lines: Line[], kind: Kind) {
  return lines.filter((line) => line.kind === kind).length;
}
