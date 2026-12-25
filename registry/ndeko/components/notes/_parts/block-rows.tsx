'use client';

import { useLayoutEffect, useRef } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';

import {
  KIND_LABELS,
  numberOf,
  spansOf,
  type Block,
  type BlockKind,
  type Span,
} from './blocks';
import type { BlockEditor } from './use-block-editor';

const ROW =
  'relative flex items-start gap-2 py-0.5 data-quote:border-foreground/20 data-quote:border-l-2 data-quote:pl-3';

const FIELD =
  'field-sizing-content block w-full min-w-0 flex-1 resize-none bg-transparent p-0 outline-none placeholder:text-muted-foreground';

const DRAWN =
  'min-h-6 w-full min-w-0 flex-1 cursor-text break-words whitespace-pre-wrap outline-none';

const MARK =
  'text-muted-foreground flex h-6 w-4 shrink-0 items-center justify-center text-[13px] tabular-nums select-none';

const DONE = 'text-muted-foreground line-through';

const KIND_CLASSES: Record<BlockKind, string> = {
  text: 'text-sm leading-6',
  heading: 'text-lg leading-7 font-semibold',
  subheading: 'text-[15px] leading-6 font-semibold',
  bullet: 'text-sm leading-6',
  number: 'text-sm leading-6',
  check: 'text-sm leading-6',
  quote: 'text-sm leading-6 text-muted-foreground',
};

function placeholderOf(kind: BlockKind) {
  if (kind === 'text') {
    return 'Write something';
  }
  return KIND_LABELS[kind];
}

function spanClassOf(span: Span) {
  if (span.isCode) {
    return 'bg-foreground/[0.06] rounded-sm px-1 py-0.5 font-mono text-[0.9em]';
  }
  return cn(span.isBold && 'font-semibold', span.isItalic && 'italic');
}

function DrawnText({ block }: { block: Block }) {
  if (block.text === '') {
    return (
      <span className='text-muted-foreground'>{placeholderOf(block.kind)}</span>
    );
  }
  return spansOf(block.text).map((span, index) => (
    <span key={index} className={spanClassOf(span)}>
      {span.text}
    </span>
  ));
}

type BlockPartProps = {
  editor: BlockEditor;
  block: Block;
};

function BlockMark({
  editor,
  block,
  number,
}: BlockPartProps & { number: number }) {
  switch (block.kind) {
    case 'bullet':
      return (
        <span className={MARK} aria-hidden='true'>
          <span className='bg-foreground/60 size-1.5 rounded-full' />
        </span>
      );
    case 'number':
      return (
        <span className={MARK} aria-hidden='true'>
          {number}.
        </span>
      );
    case 'check':
      return (
        <span className='flex h-6 w-4 shrink-0 items-center'>
          <Checkbox
            checked={block.isDone ?? false}
            onCheckedChange={() => editor.toggleDone(block)}
            aria-label='Mark as done'
          />
        </span>
      );
    default:
      return null;
  }
}

function BlockField({ editor, block }: BlockPartProps) {
  const { caret } = editor;
  const field = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    field.current?.focus();
    field.current?.setSelectionRange(caret.start, caret.end);
  }, [caret]);

  return (
    <textarea
      ref={field}
      rows={1}
      aria-label={KIND_LABELS[block.kind]}
      placeholder={placeholderOf(block.kind)}
      className={cn(FIELD, KIND_CLASSES[block.kind], block.isDone && DONE)}
      value={block.text}
      onChange={(event) => editor.write(block, event.currentTarget)}
      onSelect={(event) => editor.readSelection(event.currentTarget)}
      onKeyDown={(event) => editor.pressKey(event, block)}
      onBlur={() => editor.leave(block.id)}
    />
  );
}

type BlockRowsProps = {
  editor: BlockEditor;
  label: string;
};

export function BlockRows({ editor, label }: BlockRowsProps) {
  const { blocks, activeBlock } = editor;
  return (
    <div role='group' aria-label={label} className='flex flex-col gap-1'>
      {blocks.map((block, index) => (
        <div
          key={block.id}
          className={ROW}
          data-quote={block.kind === 'quote' || undefined}
        >
          <BlockMark
            editor={editor}
            block={block}
            number={numberOf(blocks, index)}
          />
          {block === activeBlock && (
            <BlockField editor={editor} block={block} />
          )}
          {block !== activeBlock && (
            <div
              role='textbox'
              tabIndex={0}
              aria-label={KIND_LABELS[block.kind]}
              className={cn(
                DRAWN,
                KIND_CLASSES[block.kind],
                block.isDone && DONE
              )}
              onFocus={() => editor.focusEnd(block)}
            >
              <DrawnText block={block} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
