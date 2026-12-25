import { wordsOf } from '@/registry/ndeko/lib/words';

export type Marker = '**' | '_' | '`';

const MARKERS: readonly Marker[] = ['**', '_', '`'];

export type BlockKind =
  'text' | 'heading' | 'subheading' | 'bullet' | 'number' | 'check' | 'quote';

export const KIND_LABELS: Record<BlockKind, string> = {
  text: 'Text',
  heading: 'Heading',
  subheading: 'Subheading',
  bullet: 'Bulleted list',
  number: 'Numbered list',
  check: 'Checklist',
  quote: 'Quote',
};

const LIST_KINDS: readonly BlockKind[] = ['bullet', 'number', 'check'];

export type Block = {
  id: number;
  kind: BlockKind;
  text: string;
  isDone?: boolean;
};

export type Selection = {
  start: number;
  end: number;
};

export type Span = {
  text: string;
  isBold: boolean;
  isItalic: boolean;
  isCode: boolean;
};

function markOf(text: string, marker: Marker) {
  const start = text.indexOf(marker);
  if (start === -1) {
    return null;
  }
  const innerStart = start + marker.length;
  const end = text.indexOf(marker, innerStart);
  if (end <= innerStart) {
    return null;
  }
  return { marker, start, innerStart, end };
}

function firstMarkOf(text: string) {
  const marks = MARKERS.map((marker) => markOf(text, marker));
  const found = marks.filter((mark) => mark !== null);
  found.sort((mark, other) => mark.start - other.start);
  return found.at(0);
}

function spansWith(look: Span): Span[] {
  const { text } = look;
  if (text === '') {
    return [];
  }
  const mark = firstMarkOf(text);
  if (look.isCode || !mark) {
    return [look];
  }
  const inner: Span = {
    text: text.slice(mark.innerStart, mark.end),
    isBold: look.isBold || mark.marker === '**',
    isItalic: look.isItalic || mark.marker === '_',
    isCode: mark.marker === '`',
  };
  const before = text.slice(0, mark.start);
  const after = text.slice(mark.end + mark.marker.length);
  return [
    ...spansWith({ ...look, text: before }),
    ...spansWith(inner),
    ...spansWith({ ...look, text: after }),
  ];
}

export function spansOf(text: string) {
  return spansWith({ text, isBold: false, isItalic: false, isCode: false });
}

export function isMarked(text: string, selection: Selection, marker: Marker) {
  const opens = text.slice(0, selection.start).endsWith(marker);
  const closes = text.slice(selection.end).startsWith(marker);
  return opens && closes;
}

export function toggledMark(
  text: string,
  selection: Selection,
  marker: Marker
) {
  const { start, end } = selection;
  const size = marker.length;
  const chosen = text.slice(start, end);
  if (isMarked(text, selection, marker)) {
    const head = text.slice(0, start - size);
    const tail = text.slice(end + size);
    return {
      text: `${head}${chosen}${tail}`,
      selection: { start: start - size, end: end - size },
    };
  }
  const head = text.slice(0, start);
  const tail = text.slice(end);
  return {
    text: `${head}${marker}${chosen}${marker}${tail}`,
    selection: { start: start + size, end: end + size },
  };
}

const PREFIXES: readonly { prefix: string; kind: BlockKind }[] = [
  { prefix: '# ', kind: 'heading' },
  { prefix: '## ', kind: 'subheading' },
  { prefix: '- ', kind: 'bullet' },
  { prefix: '1. ', kind: 'number' },
  { prefix: '[] ', kind: 'check' },
  { prefix: '> ', kind: 'quote' },
];

export function written(block: Block, text: string): Block {
  const typed = PREFIXES.find(({ prefix }) => text.startsWith(prefix));
  if (block.kind === 'text' && typed) {
    const rest = text.slice(typed.prefix.length);
    return { ...block, kind: typed.kind, text: rest };
  }
  return { ...block, text };
}

export function replacedBlock(blocks: readonly Block[], changed: Block) {
  return blocks.map((block) => {
    if (block.id === changed.id) {
      return changed;
    }
    return block;
  });
}

function kindAfter(kind: BlockKind) {
  if (LIST_KINDS.includes(kind)) {
    return kind;
  }
  return 'text';
}

export function splitBlock(
  blocks: readonly Block[],
  block: Block,
  selection: Selection
) {
  const index = blocks.indexOf(block);
  const ids = blocks.map((listed) => listed.id);
  const kept = { ...block, text: block.text.slice(0, selection.start) };
  const added: Block = {
    id: Math.max(...ids) + 1,
    kind: kindAfter(block.kind),
    text: block.text.slice(selection.end),
  };
  return { blocks: blocks.toSpliced(index, 1, kept, added), added };
}

export function numberOf(blocks: readonly Block[], index: number) {
  const before = blocks.slice(0, index);
  const lastOther = before.findLastIndex((block) => block.kind !== 'number');
  return index - lastOther;
}

export function wordCountOf(blocks: readonly Block[]) {
  let count = 0;
  for (const block of blocks) {
    const texts = spansOf(block.text).map((span) => span.text);
    count += wordsOf(texts.join('')).length;
  }
  return count;
}
