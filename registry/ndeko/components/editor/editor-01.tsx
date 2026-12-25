'use client';

import {
  BoldIcon,
  CodeIcon,
  Heading1Icon,
  Heading2Icon,
  ItalicIcon,
  QuoteIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Toggle } from '@/registry/ndeko/ui/toggle';

import { BlockRows } from './_parts/block-rows';
import { BLOCK_LOOKS, wordCountOf, type Block } from './_parts/blocks';
import { CARD, LAYER } from './_parts/surface';
import { BOLD, CODE, ITALIC } from './_parts/text-edit';
import { useBlockEditor, type BlockEditor } from './_parts/use-block-editor';

const TOOL = 'size-7 min-w-7 px-0 [&_svg]:size-4';

const MARKS = [
  { marker: BOLD, label: 'Bold', icon: BoldIcon },
  { marker: ITALIC, label: 'Italic', icon: ItalicIcon },
  { marker: CODE, label: 'Code', icon: CodeIcon },
] as const;

const KINDS = [
  { kind: 'heading', icon: Heading1Icon },
  { kind: 'subheading', icon: Heading2Icon },
  { kind: 'quote', icon: QuoteIcon },
] as const;

const FIRST_BLOCKS: readonly Block[] = [
  { id: 1, kind: 'heading', text: 'A letter to new volunteers' },
  {
    id: 2,
    kind: 'text',
    text: 'Thank you for giving us your **Saturday mornings**. The first hour is slow on purpose: we walk the rows, we name the plants, and nobody carries anything heavy.',
  },
  {
    id: 3,
    kind: 'text',
    text: 'Select a few words in this paragraph and the toolbar opens above it. Press `Ctrl B` or `Ctrl I` if you would rather keep your hands on the keyboard.',
  },
  {
    id: 4,
    kind: 'quote',
    text: 'Bring gloves. We have _two_ spare pairs, and they are always the first to go.',
  },
];

function keepFieldFocus(event: React.MouseEvent) {
  event.preventDefault();
}

function FloatingToolbar({ editor }: { editor: BlockEditor }) {
  const { start, end } = editor.selection;
  if (start === end) {
    return null;
  }

  return (
    <div
      role='toolbar'
      aria-label='Format the selection'
      className={cn(
        LAYER,
        'bottom-full left-0 mb-1.5 flex origin-bottom-left items-center gap-0.5'
      )}
    >
      {MARKS.map(({ marker, label, icon: Icon }) => (
        <Toggle
          key={label}
          size='sm'
          className={TOOL}
          aria-label={label}
          pressed={editor.isActiveMarked(marker)}
          onMouseDown={keepFieldFocus}
          onPressedChange={() => editor.mark(marker)}
        >
          <Icon />
        </Toggle>
      ))}
      <span className='bg-foreground/10 mx-1 h-4 w-px' />
      {KINDS.map(({ kind, icon: Icon }) => (
        <Toggle
          key={kind}
          size='sm'
          className={TOOL}
          aria-label={BLOCK_LOOKS[kind].label}
          pressed={editor.activeBlock?.kind === kind}
          onMouseDown={keepFieldFocus}
          onPressedChange={() => editor.toggleKind(kind)}
        >
          <Icon />
        </Toggle>
      ))}
    </div>
  );
}

export default function Editor01() {
  const editor = useBlockEditor(FIRST_BLOCKS);
  const words = wordCountOf(editor.blocks);

  return (
    <section
      aria-label='Letter'
      className={cn(CARD, 'flex w-full max-w-xl flex-col gap-6 px-6 pt-8 pb-4')}
    >
      <BlockRows
        editor={editor}
        label='Letter text'
        layer={<FloatingToolbar editor={editor} />}
      />
      <p className='text-muted-foreground text-xs tabular-nums'>
        {countOf(words, 'word')}
      </p>
    </section>
  );
}
