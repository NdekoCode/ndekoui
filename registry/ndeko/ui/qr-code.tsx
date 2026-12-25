import { useMemo } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';

const QUIET_ZONE = 4;

const BYTE_MODE = 0b0100;

const PADS = [0xec, 0x11];

const FIELD_POLYNOMIAL = 0x11d;

const FORMAT_POLYNOMIAL = 0x537;

const FORMAT_MASK = 0x5412;

const VERSION_POLYNOMIAL = 0x1f25;

const FIRST_VERSION_WITH_INFO = 7;

const FIRST_VERSION_WITH_LONG_COUNT = 10;

const TIMING_LINE = 6;

const MASKS = [0, 1, 2, 3, 4, 5, 6, 7];

const FINDER_LIKE = '10111010000';

const FINDER_LIKE_REVERSED = '00001011101';

type Version = {
  number: number;
  totalWords: number;
  checkWords: number;
  blocks: number;
  alignments: number[];
};

const VERSIONS: Version[] = [
  { number: 1, totalWords: 26, checkWords: 10, blocks: 1, alignments: [] },
  { number: 2, totalWords: 44, checkWords: 16, blocks: 1, alignments: [6, 18] },
  { number: 3, totalWords: 70, checkWords: 26, blocks: 1, alignments: [6, 22] },
  {
    number: 4,
    totalWords: 100,
    checkWords: 18,
    blocks: 2,
    alignments: [6, 26],
  },
  {
    number: 5,
    totalWords: 134,
    checkWords: 24,
    blocks: 2,
    alignments: [6, 30],
  },
  {
    number: 6,
    totalWords: 172,
    checkWords: 16,
    blocks: 4,
    alignments: [6, 34],
  },
  {
    number: 7,
    totalWords: 196,
    checkWords: 18,
    blocks: 4,
    alignments: [6, 22, 38],
  },
  {
    number: 8,
    totalWords: 242,
    checkWords: 22,
    blocks: 4,
    alignments: [6, 24, 42],
  },
  {
    number: 9,
    totalWords: 292,
    checkWords: 22,
    blocks: 5,
    alignments: [6, 26, 46],
  },
  {
    number: 10,
    totalWords: 346,
    checkWords: 26,
    blocks: 5,
    alignments: [6, 28, 50],
  },
];

function dataWordCountOf(version: Version) {
  const checkTotal = version.checkWords * version.blocks;
  return version.totalWords - checkTotal;
}

function countWidthOf(version: Version) {
  if (version.number >= FIRST_VERSION_WITH_LONG_COUNT) {
    return 16;
  }
  return 8;
}

function holds(version: Version, byteCount: number) {
  const header = countWidthOf(version) + 4;
  const needed = header + byteCount * 8;
  const room = dataWordCountOf(version) * 8;
  return needed <= room;
}

type Grid = {
  size: number;
  dark: boolean[];
  fixed: boolean[];
};

function emptyGridOf(size: number): Grid {
  const count = size * size;
  return {
    size,
    dark: Array<boolean>(count).fill(false),
    fixed: Array<boolean>(count).fill(false),
  };
}

function fix(grid: Grid, x: number, y: number, isDark: boolean) {
  const index = y * grid.size + x;
  grid.dark[index] = isDark;
  grid.fixed[index] = true;
}

function bitOf(value: number, position: number) {
  const shifted = value >>> position;
  return (shifted & 1) === 1;
}

function pushBits(bits: boolean[], value: number, width: number) {
  for (let position = width - 1; position >= 0; position -= 1) {
    bits.push(bitOf(value, position));
  }
}

function wordAt(bits: boolean[], start: number) {
  let word = 0;
  for (const bit of bits.slice(start, start + 8)) {
    word <<= 1;
    word |= Number(bit);
  }
  return word;
}

function dataWordsOf(bytes: Uint8Array, version: Version) {
  const wordCount = dataWordCountOf(version);
  const bits: boolean[] = [];
  pushBits(bits, BYTE_MODE, 4);
  pushBits(bits, bytes.length, countWidthOf(version));
  for (const byte of bytes) {
    pushBits(bits, byte, 8);
  }
  const room = wordCount * 8 - bits.length;
  pushBits(bits, 0, Math.min(room, 4));
  while (bits.length % 8 !== 0) {
    bits.push(false);
  }
  const words: number[] = [];
  for (let start = 0; start < bits.length; start += 8) {
    words.push(wordAt(bits, start));
  }
  const missing = wordCount - words.length;
  for (let index = 0; index < missing; index += 1) {
    words.push(PADS[index % PADS.length]);
  }
  return words;
}

function multiply(left: number, right: number) {
  let product = 0;
  for (let position = 7; position >= 0; position -= 1) {
    const carry = product >>> 7;
    product <<= 1;
    product ^= carry * FIELD_POLYNOMIAL;
    const bit = (right >>> position) & 1;
    product ^= bit * left;
  }
  return product;
}

function generatorOf(degree: number) {
  const generator = Array<number>(degree).fill(0);
  generator[degree - 1] = 1;
  let root = 1;
  for (let step = 0; step < degree; step += 1) {
    for (let index = 0; index < degree; index += 1) {
      const product = multiply(generator[index], root);
      const next = generator[index + 1] ?? 0;
      generator[index] = product ^ next;
    }
    root = multiply(root, 2);
  }
  return generator;
}

function checkWordsOf(data: number[], generator: number[]) {
  let remainder = generator.map(() => 0);
  for (const word of data) {
    const factor = word ^ remainder[0];
    const shifted = [...remainder.slice(1), 0];
    remainder = shifted.map(
      (slot, index) => slot ^ multiply(generator[index], factor)
    );
  }
  return remainder;
}

function blocksOf(data: number[], version: Version) {
  const longCount = version.totalWords % version.blocks;
  const shortCount = version.blocks - longCount;
  const shortLength = Math.floor(data.length / version.blocks);
  const blocks: number[][] = [];
  let start = 0;
  for (let index = 0; index < version.blocks; index += 1) {
    const isLong = index >= shortCount;
    const end = start + shortLength + Number(isLong);
    blocks.push(data.slice(start, end));
    start = end;
  }
  return blocks;
}

function interleavedOf(blocks: number[][]) {
  const lengths = blocks.map((block) => block.length);
  const longest = Math.max(...lengths);
  const words: number[] = [];
  for (let index = 0; index < longest; index += 1) {
    const holders = blocks.filter((block) => index < block.length);
    const column = holders.map((block) => block[index]);
    words.push(...column);
  }
  return words;
}

function allWordsOf(bytes: Uint8Array, version: Version) {
  const data = dataWordsOf(bytes, version);
  const blocks = blocksOf(data, version);
  const generator = generatorOf(version.checkWords);
  const checks = blocks.map((block) => checkWordsOf(block, generator));
  return [...interleavedOf(blocks), ...interleavedOf(checks)];
}

function fixTiming(grid: Grid) {
  for (let step = 0; step < grid.size; step += 1) {
    const isDark = step % 2 === 0;
    fix(grid, step, TIMING_LINE, isDark);
    fix(grid, TIMING_LINE, step, isDark);
  }
}

function distanceOf(x: number, y: number, centerX: number, centerY: number) {
  const across = Math.abs(x - centerX);
  const down = Math.abs(y - centerY);
  return Math.max(across, down);
}

function fixFinder(grid: Grid, centerX: number, centerY: number) {
  const firstX = Math.max(centerX - 4, 0);
  const firstY = Math.max(centerY - 4, 0);
  const endX = Math.min(centerX + 5, grid.size);
  const endY = Math.min(centerY + 5, grid.size);
  for (let y = firstY; y < endY; y += 1) {
    for (let x = firstX; x < endX; x += 1) {
      const distance = distanceOf(x, y, centerX, centerY);
      const isLight = distance === 2 || distance === 4;
      fix(grid, x, y, !isLight);
    }
  }
}

function fixAlignment(grid: Grid, centerX: number, centerY: number) {
  for (let y = centerY - 2; y <= centerY + 2; y += 1) {
    for (let x = centerX - 2; x <= centerX + 2; x += 1) {
      const distance = distanceOf(x, y, centerX, centerY);
      fix(grid, x, y, distance !== 1);
    }
  }
}

function isFinderCorner(size: number, x: number, y: number) {
  const near = TIMING_LINE;
  const far = size - 7;
  const corners = [
    [near, near],
    [far, near],
    [near, far],
  ];
  return corners.some(([cornerX, cornerY]) => cornerX === x && cornerY === y);
}

function fixAlignments(grid: Grid, centers: number[]) {
  for (const centerY of centers) {
    for (const centerX of centers) {
      const isUnderFinder = isFinderCorner(grid.size, centerX, centerY);
      if (isUnderFinder) {
        continue;
      }
      fixAlignment(grid, centerX, centerY);
    }
  }
}

function formatBitsOf(mask: number) {
  let remainder = mask;
  for (let step = 0; step < 10; step += 1) {
    const carry = remainder >>> 9;
    remainder <<= 1;
    remainder ^= carry * FORMAT_POLYNOMIAL;
  }
  const bits = (mask << 10) | remainder;
  return bits ^ FORMAT_MASK;
}

function fixFormat(grid: Grid, mask: number) {
  const bits = formatBitsOf(mask);
  const { size } = grid;
  for (let position = 0; position < 6; position += 1) {
    fix(grid, 8, position, bitOf(bits, position));
  }
  fix(grid, 8, 7, bitOf(bits, 6));
  fix(grid, 8, 8, bitOf(bits, 7));
  fix(grid, 7, 8, bitOf(bits, 8));
  for (let position = 9; position < 15; position += 1) {
    fix(grid, 14 - position, 8, bitOf(bits, position));
  }
  for (let position = 0; position < 8; position += 1) {
    fix(grid, size - 1 - position, 8, bitOf(bits, position));
  }
  for (let position = 8; position < 15; position += 1) {
    fix(grid, 8, size - 15 + position, bitOf(bits, position));
  }
  fix(grid, 8, size - 8, true);
}

function versionBitsOf(number: number) {
  let remainder = number;
  for (let step = 0; step < 12; step += 1) {
    const carry = remainder >>> 11;
    remainder <<= 1;
    remainder ^= carry * VERSION_POLYNOMIAL;
  }
  return (number << 12) | remainder;
}

function fixVersion(grid: Grid, number: number) {
  if (number < FIRST_VERSION_WITH_INFO) {
    return;
  }
  const bits = versionBitsOf(number);
  for (let position = 0; position < 18; position += 1) {
    const isDark = bitOf(bits, position);
    const far = grid.size - 11 + (position % 3);
    const near = Math.floor(position / 3);
    fix(grid, far, near, isDark);
    fix(grid, near, far, isDark);
  }
}

function frameOf(version: Version) {
  const size = version.number * 4 + 17;
  const grid = emptyGridOf(size);
  fixTiming(grid);
  fixFinder(grid, 3, 3);
  fixFinder(grid, size - 4, 3);
  fixFinder(grid, 3, size - 4);
  fixAlignments(grid, version.alignments);
  fixFormat(grid, 0);
  fixVersion(grid, version.number);
  return grid;
}

function columnPairsOf(size: number) {
  const pairs: number[] = [];
  for (let right = size - 1; right > TIMING_LINE + 1; right -= 2) {
    pairs.push(right);
  }
  return [...pairs, 5, 3, 1];
}

function rowsOf(size: number, goesUp: boolean) {
  const rows = Array.from({ length: size }, (_, y) => y);
  if (goesUp) {
    rows.reverse();
  }
  return rows;
}

function placeWords(grid: Grid, words: number[]) {
  const bits: boolean[] = [];
  for (const word of words) {
    pushBits(bits, word, 8);
  }
  let placed = 0;
  for (const [pair, right] of columnPairsOf(grid.size).entries()) {
    const goesUp = pair % 2 === 0;
    for (const y of rowsOf(grid.size, goesUp)) {
      for (const x of [right, right - 1]) {
        const index = y * grid.size + x;
        if (grid.fixed[index]) {
          continue;
        }
        grid.dark[index] = bits[placed] ?? false;
        placed += 1;
      }
    }
  }
}

function maskValueOf(mask: number, x: number, y: number) {
  const sum = x + y;
  const product = x * y;
  const productParts = (product % 2) + (product % 3);
  switch (mask) {
    case 0:
      return sum % 2;
    case 1:
      return y % 2;
    case 2:
      return x % 3;
    case 3:
      return sum % 3;
    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2;
    case 5:
      return productParts;
    case 6:
      return productParts % 2;
    default:
      return ((sum % 2) + (product % 3)) % 2;
  }
}

function maskedOf(grid: Grid, mask: number): Grid {
  const { size, fixed } = grid;
  const dark = grid.dark.map((isDark, index) => {
    const x = index % size;
    const y = Math.floor(index / size);
    const isFlipped = maskValueOf(mask, x, y) === 0;
    const shouldFlip = isFlipped && !fixed[index];
    if (shouldFlip) {
      return !isDark;
    }
    return isDark;
  });
  const masked = { size, dark, fixed };
  fixFormat(masked, mask);
  return masked;
}

function lineOf(cells: boolean[]) {
  const digits = cells.map(Number);
  return digits.join('');
}

function rowsAsLines(grid: Grid) {
  const lines: string[] = [];
  for (let y = 0; y < grid.size; y += 1) {
    const start = y * grid.size;
    const cells = grid.dark.slice(start, start + grid.size);
    lines.push(lineOf(cells));
  }
  return lines;
}

function columnsAsLines(grid: Grid) {
  const lines: string[] = [];
  for (let x = 0; x < grid.size; x += 1) {
    const cells = grid.dark.filter((_, index) => index % grid.size === x);
    lines.push(lineOf(cells));
  }
  return lines;
}

function runsOf(line: string) {
  return line.match(/0+|1+/g) ?? [];
}

function runPenaltyOf(line: string) {
  let penalty = 0;
  for (const run of runsOf(line)) {
    if (run.length >= 5) {
      penalty += run.length - 2;
    }
  }
  return penalty;
}

function finderPenaltyOf(line: string) {
  let penalty = 0;
  const lastStart = line.length - FINDER_LIKE.length;
  for (let start = 0; start <= lastStart; start += 1) {
    const isForward = line.startsWith(FINDER_LIKE, start);
    const isReversed = line.startsWith(FINDER_LIKE_REVERSED, start);
    if (isForward || isReversed) {
      penalty += 40;
    }
  }
  return penalty;
}

function isPlainSquare(grid: Grid, x: number, y: number) {
  const { size, dark } = grid;
  const index = y * size + x;
  const corner = dark[index];
  const others = [dark[index + 1], dark[index + size], dark[index + size + 1]];
  return others.every((other) => other === corner);
}

function squarePenaltyOf(grid: Grid) {
  const last = grid.size - 1;
  let penalty = 0;
  for (let y = 0; y < last; y += 1) {
    for (let x = 0; x < last; x += 1) {
      if (isPlainSquare(grid, x, y)) {
        penalty += 3;
      }
    }
  }
  return penalty;
}

function balancePenaltyOf(grid: Grid) {
  const total = grid.dark.length;
  const dark = grid.dark.filter(Boolean).length;
  const distance = Math.abs(dark * 20 - total * 10);
  const steps = Math.floor(distance / total);
  return steps * 10;
}

function penaltyOf(grid: Grid) {
  let penalty = squarePenaltyOf(grid) + balancePenaltyOf(grid);
  for (const line of [...rowsAsLines(grid), ...columnsAsLines(grid)]) {
    penalty += runPenaltyOf(line);
    penalty += finderPenaltyOf(line);
  }
  return penalty;
}

function gridOf(text: string) {
  const bytes = new TextEncoder().encode(text);
  const version = VERSIONS.find((candidate) => holds(candidate, bytes.length));
  if (!version) {
    return null;
  }
  const frame = frameOf(version);
  placeWords(frame, allWordsOf(bytes, version));
  let best = frame;
  let lowest = Infinity;
  for (const mask of MASKS) {
    const candidate = maskedOf(frame, mask);
    const penalty = penaltyOf(candidate);
    if (penalty < lowest) {
      best = candidate;
      lowest = penalty;
    }
  }
  return best;
}

function rowPathOf(line: string, y: number) {
  let path = '';
  let x = 0;
  for (const run of runsOf(line)) {
    const { length } = run;
    const isDark = run.startsWith('1');
    if (isDark) {
      path += `M${x} ${y}h${length}v1h-${length}z`;
    }
    x += length;
  }
  return path;
}

function drawingOf(text: string) {
  const grid = gridOf(text);
  if (!grid) {
    return null;
  }
  const side = grid.size + QUIET_ZONE * 2;
  return {
    viewBox: `-${QUIET_ZONE} -${QUIET_ZONE} ${side} ${side}`,
    path: rowsAsLines(grid).map(rowPathOf).join(''),
  };
}

const PLATE =
  'bg-card text-foreground dark:bg-foreground dark:text-background block size-40 shrink-0 rounded-lg';

const REFUSAL =
  'bg-foreground/[0.04] text-muted-foreground flex size-40 shrink-0 items-center justify-center rounded-lg p-4 text-center text-xs text-pretty';

const TOO_LONG = 'This text is too long for a QR code';

export type QrCodeProps = {
  /** The text to encode, up to 213 bytes. A longer one shows a message instead of a code. */
  value: string;
  /** The accessible name: "QR code of the invoice link". */
  label: string;
  className?: string;
};

export function QrCode({ value, label, className }: QrCodeProps) {
  const drawing = useMemo(() => drawingOf(value), [value]);

  if (!drawing) {
    return (
      <p data-slot='qr-code' className={cn(REFUSAL, className)}>
        {TOO_LONG}
      </p>
    );
  }

  return (
    <svg
      data-slot='qr-code'
      role='img'
      aria-label={label}
      viewBox={drawing.viewBox}
      shapeRendering='crispEdges'
      className={cn(PLATE, className)}
    >
      <path d={drawing.path} fill='currentColor' />
    </svg>
  );
}
