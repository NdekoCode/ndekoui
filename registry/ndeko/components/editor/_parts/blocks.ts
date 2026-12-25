import { wordsOf } from '@/registry/ndeko/lib/words';

import { BOLD, CODE, ITALIC, MARKERS, type Marker } from './text-edit';

export type BlockKind =
  'text' | 'heading' | 'subheading' | 'bullet' | 'number' | 'check' | 'quote';

export type Block = {
  id: number;
  kind: BlockKind;
  text: string;
  isDone?: boolean;
};

type BlockLook = {
  label: string;
  hint: string;
  className: string;
};

export const BLOCK_LOOKS: Record<BlockKind, BlockLook> = {
  text: {
    label: 'Text',
    hint: 'Plain paragraph',
    className: 'text-sm leading-6',
  },
  heading: {
    label: 'Heading',
    hint: 'Type # and a space',
    className: 'text-lg leading-7 font-semibold',
  },
  subheading: {
    label: 'Subheading',
    hint: 'Type ## and a space',
    className: 'text-[15px] leading-6 font-semibold',
  },
  bullet: {
    label: 'Bulleted list',
    hint: 'Type - and a space',
    className: 'text-sm leading-6',
  },
  number: {
    label: 'Numbered list',
    hint: 'Type 1. and a space',
    className: 'text-sm leading-6',
  },
  check: {
    label: 'Checklist',
    hint: 'Type [] and a space',
    className: 'text-sm leading-6',
  },
  quote: {
    label: 'Quote',
    hint: 'Type > and a space',
    className: 'text-sm leading-6 text-muted-foreground',
  },
};

const LIST_KINDS: readonly BlockKind[] = ['bullet', 'number', 'check'];

const PREFIXES: readonly { prefix: string; kind: BlockKind }[] = [
  { prefix: '# ', kind: 'heading' },
  { prefix: '## ', kind: 'subheading' },
  { prefix: '- ', kind: 'bullet' },
  { prefix: '1. ', kind: 'number' },
  { prefix: '[] ', kind: 'check' },
  { prefix: '> ', kind: 'quote' },
];

type SpanLook = {
  isBold: boolean;
  isItalic: boolean;
  isCode: boolean;
};

export type Span = SpanLook & {
  text: string;
};

const PLAIN: SpanLook = { isBold: false, isItalic: false, isCode: false };

type Mark = {
  marker: Marker;
  start: number;
  end: number;
};

function markOf(text: string, marker: Marker): Mark | null {
  const start = text.indexOf(marker);
  if (start === -1) {
    return null;
  }
  const innerStart = start + marker.length;
  const end = text.indexOf(marker, innerStart);
  const hasText = end > innerStart;
  if (!hasText) {
    return null;
  }
  return { marker, start, end };
}

function firstMarkOf(text: string) {
  let first: Mark | null = null;
  for (const marker of MARKERS) {
    const mark = markOf(text, marker);
    const isEarlier = mark !== null && mark.start < (first?.start ?? Infinity);
    if (isEarlier) {
      first = mark;
    }
  }
  return first;
}

export function spansOf(text: string, look: SpanLook = PLAIN): Span[] {
  if (text === '') {
    return [];
  }
  const mark = firstMarkOf(text);
  if (look.isCode || !mark) {
    return [{ ...look, text }];
  }
  const size = mark.marker.length;
  const innerLook = {
    isBold: look.isBold || mark.marker === BOLD,
    isItalic: look.isItalic || mark.marker === ITALIC,
    isCode: mark.marker === CODE,
  };
  const before = text.slice(0, mark.start);
  const inner = text.slice(mark.start + size, mark.end);
  const after = text.slice(mark.end + size);
  return [
    ...spansOf(before, look),
    ...spansOf(inner, innerLook),
    ...spansOf(after, look),
  ];
}

function plainTextOf(text: string) {
  const spans = spansOf(text);
  return spans.map((span) => span.text).join('');
}

export function wordCountOf(blocks: readonly Block[]) {
  let count = 0;
  for (const block of blocks) {
    const words = wordsOf(plainTextOf(block.text));
    count += words.length;
  }
  return count;
}

export function numberOf(blocks: readonly Block[], index: number) {
  let number = 1;
  while (blocks[index - number]?.kind === 'number') {
    number += 1;
  }
  return number;
}

export function blockOf(blocks: readonly Block[], id: number | undefined) {
  return blocks.find((block) => block.id === id);
}

export function patchBlock(
  blocks: readonly Block[],
  id: number,
  patch: Partial<Block>
) {
  return blocks.map((block) => {
    if (block.id !== id) {
      return block;
    }
    return { ...block, ...patch };
  });
}

export function typedPatchOf(block: Block, text: string) {
  if (block.kind !== 'text') {
    return null;
  }
  const typed = PREFIXES.find(({ prefix }) => text.startsWith(prefix));
  if (!typed) {
    return null;
  }
  return { kind: typed.kind, text: text.slice(typed.prefix.length) };
}

export function nextIdOf(blocks: readonly Block[]) {
  const ids = blocks.map((block) => block.id);
  return Math.max(0, ...ids) + 1;
}

export function followingKindOf(kind: BlockKind): BlockKind {
  if (LIST_KINDS.includes(kind)) {
    return kind;
  }
  return 'text';
}
