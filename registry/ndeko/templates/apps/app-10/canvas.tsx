'use client';

import {
  PencilIcon,
  RedoIcon,
  TextQuoteIcon,
  UndoIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { plainTextOf } from './format';
import {
  askAbout,
  blocksOf,
  canvasLineOf,
  hasNewer,
  hasOlder,
  saveEditing,
  startEditing,
  stepVersion,
  stopEditing,
  type Block,
  type BlockKind,
  type StudioProps,
} from './model';

const BLOCK =
  'group hover:bg-foreground/[0.03] focus-within:bg-foreground/[0.03] relative -mx-3 rounded-lg px-3 py-1.5 transition-colors duration-150';

const BLOCK_TOOLS =
  'bg-card hairline-ring ring-border absolute end-2 -top-4 z-10 flex rounded-full p-0.5 opacity-0 transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100';

const FIRST_LOOK = 'text-xl font-semibold text-balance';

const KIND_LOOK: Record<BlockKind, string> = {
  heading: 'pt-2 text-base font-semibold text-balance',
  text: 'text-[15px] leading-relaxed text-pretty',
  point:
    'flex gap-2.5 text-[15px] leading-relaxed before:bg-foreground/40 before:mt-2.5 before:size-1.5 before:shrink-0 before:rounded-full',
};

function textLookOf(kind: BlockKind, isFirst: boolean) {
  if (isFirst) {
    return FIRST_LOOK;
  }
  return KIND_LOOK[kind];
}

function BlockEditor({ studio, setStudio }: StudioProps) {
  const text = studio.editText;
  const isEmpty = text.trim() === '';

  function changeText(event: React.ChangeEvent<HTMLTextAreaElement>) {
    const editText = event.target.value;
    setStudio((current) => ({ ...current, editText }));
  }

  return (
    <div className='flex flex-col gap-2 py-2'>
      <Textarea
        value={text}
        aria-label='Edit this passage'
        rows={4}
        onChange={changeText}
      />
      <div className='flex gap-2'>
        <Button
          size='sm'
          disabled={isEmpty}
          onClick={() => setStudio(saveEditing)}
        >
          Save version
        </Button>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => setStudio(stopEditing)}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

type BlockViewProps = StudioProps & {
  block: Block;
  index: number;
};

function BlockView({ block, index, studio, setStudio }: BlockViewProps) {
  const isStreaming = studio.stream !== null;

  return (
    <div className={BLOCK}>
      <p className={textLookOf(block.kind, index === 0)}>{block.text}</p>
      <div className={BLOCK_TOOLS}>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Ask about this passage'
          onClick={() => setStudio((current) => askAbout(current, index))}
        >
          <TextQuoteIcon />
        </Button>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Edit this passage'
          data-passage={index}
          disabled={isStreaming}
          onClick={() => setStudio((current) => startEditing(current, index))}
        >
          <PencilIcon />
        </Button>
      </div>
    </div>
  );
}

export function Canvas({ studio, setStudio }: StudioProps) {
  const blocks = blocksOf(studio);

  function close() {
    setStudio((current) => ({ ...current, isCanvasOpen: false }));
  }

  return (
    <>
      <header className='flex h-12 shrink-0 items-center gap-1 px-4'>
        <div className='flex min-w-0 flex-1 flex-col leading-tight'>
          <h2 className='text-[13px] font-medium'>Canvas</h2>
          <p
            aria-live='polite'
            className='text-muted-foreground truncate text-xs tabular-nums'
          >
            {canvasLineOf(studio)}
          </p>
        </div>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Older version'
          disabled={!hasOlder(studio)}
          onClick={() => setStudio((current) => stepVersion(current, -1))}
        >
          <UndoIcon />
        </Button>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Newer version'
          disabled={!hasNewer(studio)}
          onClick={() => setStudio((current) => stepVersion(current, 1))}
        >
          <RedoIcon />
        </Button>
        <CopyButton text={plainTextOf(blocks)} label='Copy the page' />
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Close the canvas'
          onClick={close}
          className='@6xl:hidden'
        >
          <XIcon />
        </Button>
      </header>
      <article
        aria-label='Page'
        className='min-h-0 flex-1 overflow-y-auto px-7 pt-5 pb-12'
      >
        <div className='mx-auto flex max-w-xl flex-col gap-1.5'>
          {blocks.map((block, index) => {
            if (studio.editing === index) {
              return (
                <BlockEditor
                  key={`edit-${index}`}
                  studio={studio}
                  setStudio={setStudio}
                />
              );
            }
            return (
              <BlockView
                key={index}
                block={block}
                index={index}
                studio={studio}
                setStudio={setStudio}
              />
            );
          })}
        </div>
      </article>
    </>
  );
}
