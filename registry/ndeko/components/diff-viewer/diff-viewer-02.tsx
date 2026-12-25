'use client';

import { useState } from 'react';

import { ChevronsUpDownIcon, FileTextIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { Switch } from '@/registry/ndeko/ui/switch';

import { NEW_FILE, OLD_FILE, linesBetween, type Line } from './_parts/diff';
import {
  CARD,
  CODE,
  Counts,
  HEAD,
  Mark,
  NUMBER,
  ROW_CLASS,
} from './_parts/looks';

/** The number of lines kept on each side of a change. */
const AROUND = 2;

const FOLD =
  'bg-foreground/[0.03] text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground focus-visible:inset-ring-ring/40 flex h-8 w-full cursor-pointer items-center gap-2 px-4 font-sans text-xs outline-none transition-colors duration-150 focus-visible:inset-ring-2 [&_svg]:size-3.5';

const LINES = linesBetween(OLD_FILE, NEW_FILE);

type Block = {
  first: number;
  isFar: boolean;
  lines: Line[];
};

function isNearChange(index: number) {
  const start = Math.max(index - AROUND, 0);
  const near = LINES.slice(start, index + AROUND + 1);
  return near.some((line) => line.kind !== 'same');
}

function blocksOfLines() {
  const blocks: Block[] = [];
  for (const line of LINES) {
    const isFar = !isNearChange(line.index);
    const last = blocks.at(-1);
    if (last?.isFar === isFar) {
      last.lines.push(line);
      continue;
    }
    blocks.push({ first: line.index, isFar, lines: [line] });
  }
  return blocks;
}

const BLOCKS = blocksOfLines();

const FAR_STARTS = BLOCKS.filter((block) => block.isFar).map(
  (block) => block.first
);

function toggleTextOf(isAllOpen: boolean) {
  if (isAllOpen) {
    return 'Fold again';
  }
  return 'Show it all';
}

function wrapClassOf(wraps: boolean) {
  if (wraps) {
    return 'min-w-0 flex-1 pr-4 whitespace-pre-wrap wrap-anywhere';
  }
  return 'pr-4 whitespace-pre';
}

function widthClassOf(wraps: boolean) {
  if (wraps) {
    return 'w-full';
  }
  return 'w-max min-w-full';
}

function UnifiedLine({ line, wraps }: { line: Line; wraps: boolean }) {
  return (
    <div className={cn('flex', ROW_CLASS[line.kind])}>
      <span className={cn(NUMBER, 'max-sm:hidden')}>{line.oldNumber}</span>
      <span className={NUMBER}>{line.newNumber}</span>
      <Mark kind={line.kind} />
      <code className={wrapClassOf(wraps)}>{line.text}</code>
    </div>
  );
}

export default function DiffViewer02() {
  const [opened, setOpened] = useState<number[]>([]);
  const [wraps, setWraps] = useState(false);
  const isAllOpen = opened.length === FAR_STARTS.length;

  function toggleAll() {
    if (isAllOpen) {
      setOpened([]);
      return;
    }
    setOpened(FAR_STARTS);
  }

  return (
    <section
      aria-label='Changes in one column'
      className={cn(CARD, 'max-w-3xl')}
    >
      <header className={HEAD}>
        <FileTextIcon className='text-muted-foreground size-4' />
        <h3 className='min-w-0 truncate font-mono text-xs font-medium'>
          src/prices.rs
        </h3>
        <Counts lines={LINES} />
        <div className='ml-auto flex items-center gap-2'>
          <label className='flex cursor-pointer items-center gap-2 text-xs'>
            Wrap
            <Switch checked={wraps} onCheckedChange={setWraps} />
          </label>
          <Button variant='ghost' size='sm' onClick={toggleAll}>
            {toggleTextOf(isAllOpen)}
          </Button>
          <CopyButton text={NEW_FILE} label='Copy the new file' />
        </div>
      </header>
      <div
        tabIndex={0}
        role='region'
        aria-label='Lines'
        className={cn(
          CODE,
          'focus-visible:inset-ring-ring/40 overflow-x-auto outline-none focus-visible:inset-ring-2'
        )}
      >
        <div className={widthClassOf(wraps)}>
          {BLOCKS.map(({ first, isFar, lines }) => {
            const isHidden = isFar && !opened.includes(first);

            return (
              <div key={first}>
                {isHidden && (
                  <button
                    type='button'
                    className={FOLD}
                    onClick={() => setOpened([...opened, first])}
                  >
                    <ChevronsUpDownIcon />
                    {`Show ${countOf(lines.length, 'line')} without a change`}
                  </button>
                )}
                {!isHidden &&
                  lines.map((line) => (
                    <UnifiedLine key={line.index} line={line} wraps={wraps} />
                  ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
