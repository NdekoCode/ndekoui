'use client';

import { useState } from 'react';

import { ChevronRightIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';

import { COLUMN } from './_parts/looks';
import {
  childrenOf,
  columnsOf,
  isLeaf,
  keyOf,
  leavesUnder,
  nameAt,
  startsWith,
  textOf,
  type Path,
} from './_parts/places';

const SHOWN_TAGS = 3;

const FIRST_COLUMN: Path = [0];

const FIRST_CHOSEN = leavesUnder([0, 0]).map(keyOf);

const TAG =
  'bg-foreground/[0.06] flex h-6 max-w-full items-center gap-1 rounded-full pr-1 pl-2.5 text-xs transition-[opacity,scale] duration-200 ease-(--ease-out-strong) starting:scale-90 starting:opacity-0 motion-reduce:transition-opacity';

const DROP =
  'text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:ring-ring/40 flex size-4 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-[3px] [&_svg]:size-3';

const OPEN =
  'focus-visible:ring-ring/40 flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-1.5 text-left text-[13px] outline-none hover:bg-foreground/5 focus-visible:ring-[3px] aria-expanded:bg-foreground/[0.07] [&_svg]:size-3.5';

type Tick = 'none' | 'some' | 'all';

/** Keys of the shops chosen, whatever the level they were ticked at. */
type Chosen = readonly string[];

function tickOf(chosen: Chosen, path: Path): Tick {
  const leaves = leavesUnder(path).map(keyOf);
  const count = leaves.filter((leaf) => chosen.includes(leaf)).length;
  if (count === 0) {
    return 'none';
  }
  if (count === leaves.length) {
    return 'all';
  }
  return 'some';
}

function toggledOf(chosen: Chosen, path: Path): Chosen {
  const leaves = leavesUnder(path).map(keyOf);
  const others = chosen.filter((kept) => !leaves.includes(kept));
  if (tickOf(chosen, path) === 'all') {
    return others;
  }
  return [...others, ...leaves];
}

function tagsUnder(chosen: Chosen, path: Path): Path[] {
  const isFull = path.length > 0 && tickOf(chosen, path) === 'all';
  if (isFull) {
    return [path];
  }
  return childrenOf(path).flatMap((child) => tagsUnder(chosen, child));
}

function summaryOf(count: number) {
  if (count === 0) {
    return 'No place yet, the offer would reach nobody';
  }
  return `The offer reaches ${countOf(count, 'place')}`;
}

type ZoneRowProps = {
  path: Path;
  tick: Tick;
  isOpen: boolean;
  onToggle: () => void;
  onOpen: () => void;
};

function ZoneRow({ path, tick, isOpen, onToggle, onOpen }: ZoneRowProps) {
  const name = nameAt(path);
  const isFinal = isLeaf(path);

  return (
    <div className='flex h-8 shrink-0 items-center gap-1.5 pl-2'>
      <Checkbox
        aria-label={`Choose ${name}`}
        checked={tick === 'all'}
        indeterminate={tick === 'some'}
        onCheckedChange={onToggle}
      />
      <button
        type='button'
        aria-expanded={isOpen}
        className={OPEN}
        onClick={isFinal ? onToggle : onOpen}
      >
        <span className='min-w-0 flex-1 truncate'>{name}</span>
        {!isFinal && <ChevronRightIcon className='text-muted-foreground' />}
      </button>
    </div>
  );
}

function ZoneTag({ path, onRemove }: { path: Path; onRemove: () => void }) {
  const name = nameAt(path);

  return (
    <li className={TAG}>
      <span className='truncate'>{name}</span>
      <button
        type='button'
        aria-label={`Remove ${name}`}
        className={DROP}
        onClick={onRemove}
      >
        <XIcon />
      </button>
    </li>
  );
}

export default function Cascader03() {
  const [chosen, setChosen] = useState<Chosen>(FIRST_CHOSEN);
  const [column, setColumn] = useState(FIRST_COLUMN);
  const tags = tagsUnder(chosen, []);
  const shownTags = tags.slice(0, SHOWN_TAGS);
  const hiddenCount = tags.length - shownTags.length;
  const isEmpty = chosen.length === 0;

  function toggle(path: Path) {
    setChosen(toggledOf(chosen, path));
  }

  return (
    <section
      aria-label='Where the offer shows'
      className='bg-card hairline-ring ring-border flex w-full max-w-xl min-w-0 flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]'
    >
      <header className='hairline-b border-border flex flex-col gap-2 p-4'>
        <div className='flex items-center justify-between gap-2'>
          <h3 className='text-sm font-medium'>Where the offer shows</h3>
          <Button
            variant='ghost'
            size='sm'
            disabled={isEmpty}
            onClick={() => setChosen([])}
          >
            Clear
          </Button>
        </div>
        <ul
          aria-label='Chosen places'
          className='flex min-h-6 flex-wrap items-center gap-1.5'
        >
          {shownTags.map((path) => (
            <ZoneTag
              key={keyOf(path)}
              path={path}
              onRemove={() => toggle(path)}
            />
          ))}
          {hiddenCount > 0 && (
            <li className='text-muted-foreground text-xs tabular-nums'>
              {`and ${hiddenCount} more`}
            </li>
          )}
          {isEmpty && (
            <li className='text-muted-foreground text-xs'>
              Tick a region, a town or a single shop
            </li>
          )}
        </ul>
      </header>
      <div className='flex h-60 overflow-x-auto'>
        {columnsOf(column).map((parent) => (
          <div
            key={keyOf(parent)}
            role='group'
            aria-label={textOf(parent)}
            className={cn(COLUMN, 'min-w-40 flex-1')}
          >
            {childrenOf(parent).map((path) => (
              <ZoneRow
                key={keyOf(path)}
                path={path}
                tick={tickOf(chosen, path)}
                isOpen={startsWith(column, path)}
                onToggle={() => toggle(path)}
                onOpen={() => setColumn(path)}
              />
            ))}
          </div>
        ))}
      </div>
      <footer className='hairline-t border-border px-4 py-2.5'>
        <p role='status' className='text-muted-foreground text-xs tabular-nums'>
          {summaryOf(chosen.length)}
        </p>
      </footer>
    </section>
  );
}
