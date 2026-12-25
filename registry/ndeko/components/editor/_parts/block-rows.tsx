'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';

import {
  BLOCK_LOOKS,
  numberOf,
  spansOf,
  type Block,
  type BlockKind,
  type Span,
} from './blocks';
import { rangeOf } from './text-edit';
import {
  type BlockEditor,
  type BlockKeyEvent,
  type Caret,
} from './use-block-editor';
import { usePlacedRange } from './use-placed-range';

const ROW =
  'relative flex items-start gap-2 py-0.5 data-quote:border-foreground/20 data-quote:border-l-2 data-quote:pl-3';

const FIELD =
  'field-sizing-content block w-full min-w-0 flex-1 resize-none bg-transparent p-0 outline-none placeholder:text-muted-foreground';

const DRAWN =
  'min-h-6 w-full min-w-0 flex-1 cursor-text break-words whitespace-pre-wrap outline-none';

const MARK =
  'text-muted-foreground flex h-6 w-4 shrink-0 items-center justify-center text-[13px] tabular-nums select-none';

const DONE = 'text-muted-foreground line-through';

const INLINE_CODE =
  'bg-foreground/[0.06] rounded-sm px-1 py-0.5 font-mono text-[0.9em]';

function spanClassOf(span: Span) {
  if (span.isCode) {
    return INLINE_CODE;
  }
  return cn(span.isBold && 'font-semibold', span.isItalic && 'italic');
}

function placeholderOf(kind: BlockKind) {
  if (kind === 'text') {
    return 'Write something';
  }
  return BLOCK_LOOKS[kind].label;
}

function DrawnText({ text }: { text: string }) {
  return spansOf(text).map((span, index) => (
    <span key={index} className={spanClassOf(span)}>
      {span.text}
    </span>
  ));
}

type BlockMarkProps = {
  block: Block;
  number: number;
  onDoneChange: (isDone: boolean) => void;
};

function BlockMark({ block, number, onDoneChange }: BlockMarkProps) {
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
            onCheckedChange={onDoneChange}
            aria-label='Mark as done'
          />
        </span>
      );
    default:
      return null;
  }
}

type OnKey = (event: BlockKeyEvent) => boolean;

type BlockFieldProps = {
  editor: BlockEditor;
  block: Block;
  caret: Caret;
  className: string;
  onKey?: OnKey;
};

function BlockField({
  editor,
  block,
  caret,
  className,
  onKey,
}: BlockFieldProps) {
  const field = usePlacedRange(caret);

  function readSelection(event: React.SyntheticEvent<HTMLTextAreaElement>) {
    editor.readSelection(rangeOf(event.currentTarget));
  }

  function pressKey(event: BlockKeyEvent) {
    const isTaken = onKey?.(event) ?? false;
    if (isTaken) {
      event.preventDefault();
      return;
    }
    editor.pressKey(event, block);
  }

  return (
    <textarea
      ref={field}
      rows={1}
      aria-label={BLOCK_LOOKS[block.kind].label}
      placeholder={placeholderOf(block.kind)}
      className={cn(FIELD, className)}
      value={block.text}
      onChange={(event) => editor.write(block, event.currentTarget)}
      onSelect={readSelection}
      onKeyUp={readSelection}
      onClick={readSelection}
      onKeyDown={pressKey}
      onBlur={() => editor.leave(block.id)}
    />
  );
}

type BlockRowProps = {
  editor: BlockEditor;
  block: Block;
  number: number;
  onKey?: OnKey;
  layer: React.ReactNode;
};

function BlockRow({ editor, block, number, onKey, layer }: BlockRowProps) {
  const { caret } = editor;
  const isActive = caret?.id === block.id;
  const isQuote = block.kind === 'quote';
  const isEmpty = block.text === '';
  const textClassName = cn(
    BLOCK_LOOKS[block.kind].className,
    block.isDone && DONE
  );

  return (
    <div className={ROW} data-quote={isQuote || undefined}>
      <BlockMark
        block={block}
        number={number}
        onDoneChange={(isDone) => editor.patch(block.id, { isDone })}
      />
      {isActive && (
        <>
          <BlockField
            editor={editor}
            block={block}
            caret={caret}
            className={textClassName}
            onKey={onKey}
          />
          {layer}
        </>
      )}
      {!isActive && (
        <div
          role='textbox'
          tabIndex={0}
          aria-label={BLOCK_LOOKS[block.kind].label}
          className={cn(DRAWN, textClassName)}
          onFocus={() => editor.focusEnd(block)}
        >
          {isEmpty && (
            <span className='text-muted-foreground'>
              {placeholderOf(block.kind)}
            </span>
          )}
          <DrawnText text={block.text} />
        </div>
      )}
    </div>
  );
}

type BlockRowsProps = {
  editor: BlockEditor;
  label: string;
  onKey?: OnKey;
  layer: React.ReactNode;
};

export function BlockRows({ editor, label, onKey, layer }: BlockRowsProps) {
  return (
    <div role='group' aria-label={label} className='flex flex-col gap-1'>
      {editor.blocks.map((block, index) => (
        <BlockRow
          key={block.id}
          editor={editor}
          block={block}
          number={numberOf(editor.blocks, index)}
          onKey={onKey}
          layer={layer}
        />
      ))}
    </div>
  );
}
