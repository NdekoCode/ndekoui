'use client';

import { useState } from 'react';

import {
  BoldIcon,
  CodeIcon,
  Heading1Icon,
  Heading2Icon,
  ItalicIcon,
  ListChecksIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Kbd, KbdGroup } from '@/registry/ndeko/ui/kbd';
import { Toggle } from '@/registry/ndeko/ui/toggle';

import { BlockRows } from './_parts/block-rows';
import { KIND_LABELS, wordCountOf, type Block } from './_parts/blocks';
import { CARD } from './_parts/library';
import { useBlockEditor, type BlockEditor } from './_parts/use-block-editor';

const TITLE =
  'w-full bg-transparent text-xl font-semibold outline-none placeholder:text-muted-foreground';

const TOOLBAR =
  'bg-foreground/[0.03] flex flex-wrap items-center gap-0.5 rounded-t-xl p-1.5';

const TOOL = 'size-7 min-w-7 px-0 [&_svg]:size-4';

const DIVIDER = 'bg-foreground/10 mx-1 h-4 w-px';

const MARK_TOOLS = [
  { marker: '**', label: 'Bold', Icon: BoldIcon },
  { marker: '_', label: 'Italic', Icon: ItalicIcon },
  { marker: '`', label: 'Code', Icon: CodeIcon },
] as const;

const KIND_TOOLS = [
  { kind: 'heading', Icon: Heading1Icon },
  { kind: 'subheading', Icon: Heading2Icon },
  { kind: 'bullet', Icon: ListIcon },
  { kind: 'number', Icon: ListOrderedIcon },
  { kind: 'check', Icon: ListChecksIcon },
  { kind: 'quote', Icon: QuoteIcon },
] as const;

const FIRST_BLOCKS: readonly Block[] = [
  {
    id: 1,
    kind: 'text',
    text: 'Agreed on **two sites** and _one_ shared shed. Ilan keeps the keys.',
  },
  { id: 2, kind: 'heading', text: 'Before the first planting' },
  { id: 3, kind: 'check', text: 'Test the soil on both plots', isDone: true },
  { id: 4, kind: 'check', text: 'Borrow the tiller from the school' },
  { id: 5, kind: 'check', text: 'Print the watering rota' },
  { id: 6, kind: 'heading', text: 'Order of work' },
  { id: 7, kind: 'number', text: 'Mark the beds with string' },
  { id: 8, kind: 'number', text: 'Lay the compost, about `4 cm`' },
  {
    id: 9,
    kind: 'quote',
    text: 'If it rains on Saturday, we meet on Sunday at ten.',
  },
];

function keepFieldFocus(event: React.MouseEvent) {
  event.preventDefault();
}

function Toolbar({ editor }: { editor: BlockEditor }) {
  const { activeBlock } = editor;
  const isIdle = activeBlock === undefined;
  return (
    <div role='toolbar' aria-label='Formatting' className={TOOLBAR}>
      {MARK_TOOLS.map(({ marker, label, Icon }) => (
        <Toggle
          key={label}
          size='sm'
          className={TOOL}
          aria-label={label}
          disabled={isIdle}
          pressed={editor.isMarkedWith(marker)}
          onMouseDown={keepFieldFocus}
          onPressedChange={() => editor.mark(marker)}
        >
          <Icon />
        </Toggle>
      ))}
      <span className={DIVIDER} />
      {KIND_TOOLS.map(({ kind, Icon }) => (
        <Toggle
          key={kind}
          size='sm'
          className={TOOL}
          aria-label={KIND_LABELS[kind]}
          disabled={isIdle}
          pressed={activeBlock?.kind === kind}
          onMouseDown={keepFieldFocus}
          onPressedChange={() => editor.pickKind(kind)}
        >
          <Icon />
        </Toggle>
      ))}
    </div>
  );
}

export default function Notes03() {
  const [title, setTitle] = useState('Community garden, first meeting');
  const editor = useBlockEditor(FIRST_BLOCKS);
  const words = wordCountOf(editor.blocks);

  return (
    <section aria-label='Note editor' className={cn(CARD, 'w-full max-w-xl')}>
      <Toolbar editor={editor} />
      <div className='flex flex-col gap-3 px-5 pt-5 pb-6'>
        <input
          className={TITLE}
          aria-label='Note title'
          placeholder='Untitled note'
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <BlockRows editor={editor} label='Note body' />
      </div>
      <footer className='text-muted-foreground flex flex-wrap items-center justify-between gap-2 px-5 pb-4 text-xs'>
        <span className='tabular-nums'>{countOf(words, 'word')}</span>
        <span className='flex items-center gap-1.5'>
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>B</Kbd>
          </KbdGroup>
          bold
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <Kbd>I</Kbd>
          </KbdGroup>
          italic
        </span>
      </footer>
    </section>
  );
}
