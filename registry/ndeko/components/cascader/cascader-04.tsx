'use client';

import { useEffect, useState, type KeyboardEvent } from 'react';

import {
  ArrowLeftIcon,
  CheckIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  RotateCcwIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Skeleton } from '@/registry/ndeko/ui/skeleton';

import {
  childOf,
  childrenOf,
  isLeaf,
  isSamePath,
  keyOf,
  leavesUnder,
  nameAt,
  textOf,
  type Path,
} from './_parts/places';

const LOAD_MS = 700;

const PANEL =
  'bg-card hairline-ring ring-border flex h-96 w-full min-w-0 max-w-sm flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ROW =
  'hover:bg-foreground/5 focus-visible:bg-foreground/5 focus-visible:inset-ring-ring/40 flex h-11 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left text-[13px] outline-none transition-colors duration-150 focus-visible:inset-ring-2 [&_svg]:size-4 [&_svg]:shrink-0';

const SLIDE =
  'flex flex-1 flex-col gap-px overflow-y-auto p-1.5 transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-x-4 starting:opacity-0 motion-reduce:transition-opacity';

const CRUMB =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/40 cursor-pointer rounded-sm px-1 text-xs outline-none transition-colors duration-150 focus-visible:ring-[3px] disabled:text-foreground disabled:cursor-default disabled:font-medium';

const FAILING: Path = [2, 0];

const GHOSTS = ['w-28', 'w-36', 'w-24', 'w-32'];

type Browser = {
  path: Path;
  load: 'waiting' | 'failed' | 'ready';
  seen: readonly Path[];
  hasFailedOnce: boolean;
  chosen: Path | null;
};

const FIRST_BROWSER: Browser = {
  path: [],
  load: 'ready',
  seen: [[]],
  hasFailedOnce: false,
  chosen: null,
};

function loadOf(browser: Browser, path: Path) {
  const isSeen = browser.seen.some((seen) => isSamePath(seen, path));
  if (isSeen) {
    return 'ready';
  }
  return 'waiting';
}

function movedTo(browser: Browser, path: Path): Browser {
  return { ...browser, path, load: loadOf(browser, path) };
}

function steppedOf(browser: Browser, index: number): Browser {
  const path = childOf(browser.path, index);
  if (isLeaf(path)) {
    return { ...browser, chosen: path };
  }
  return movedTo(browser, path);
}

function cutTo(browser: Browser, depth: number) {
  return movedTo(browser, browser.path.slice(0, depth));
}

function settledOf(browser: Browser): Browser {
  const isFailing = isSamePath(browser.path, FAILING);
  const failsNow = isFailing && !browser.hasFailedOnce;
  if (failsNow) {
    return { ...browser, hasFailedOnce: true, load: 'failed' };
  }
  return { ...browser, load: 'ready', seen: [...browser.seen, browser.path] };
}

function messageOf(chosen: Path | null) {
  if (!chosen) {
    return 'Go down until you reach a shop';
  }
  return `${textOf(chosen)} is chosen`;
}

function titleOf(path: Path) {
  if (path.length === 0) {
    return 'All places';
  }
  return nameAt(path);
}

function insideTextOf(path: Path) {
  if (isLeaf(path)) {
    return '';
  }
  return String(leavesUnder(path).length);
}

type LevelProps = {
  path: Path;
  chosen: Path | null;
  onStep: (index: number) => void;
};

function Level({ path, chosen, onStep }: LevelProps) {
  return (
    <ul className={SLIDE} aria-label={titleOf(path)}>
      {childrenOf(path).map((child, index) => {
        const isFinal = isLeaf(child);
        const isChosen = chosen !== null && isSamePath(chosen, child);
        return (
          <li key={keyOf(child)}>
            <button type='button' className={ROW} onClick={() => onStep(index)}>
              <span className='min-w-0 flex-1 truncate'>{nameAt(child)}</span>
              <span className='text-muted-foreground text-xs tabular-nums'>
                {insideTextOf(child)}
              </span>
              {isChosen && <CheckIcon className='text-primary-ink' />}
              {!isFinal && (
                <ChevronRightIcon className='text-muted-foreground' />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export default function Cascader04() {
  const [browser, setBrowser] = useState(FIRST_BROWSER);
  const { path, load, chosen } = browser;
  const isAtTop = path.length === 0;
  const crumbs = [[], ...path.map((_, index) => path.slice(0, index + 1))];

  useEffect(() => {
    if (load !== 'waiting') {
      return;
    }
    const timer = setTimeout(() => setBrowser(settledOf), LOAD_MS);
    return () => clearTimeout(timer);
  }, [load, path]);

  function goUp() {
    setBrowser(cutTo(browser, path.length - 1));
  }

  function pressKey(event: KeyboardEvent) {
    const isLeaving = event.key === 'Backspace' || event.key === 'ArrowLeft';
    if (!isLeaving || isAtTop) {
      return;
    }
    event.preventDefault();
    goUp();
  }

  return (
    <section aria-label='Choose a place' className={PANEL} onKeyDown={pressKey}>
      <header className='hairline-b border-border flex h-12 shrink-0 items-center gap-1 px-2'>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Go up one level'
          disabled={isAtTop}
          onClick={goUp}
        >
          <ArrowLeftIcon />
        </Button>
        <h3
          className='min-w-0 flex-1 truncate text-sm font-medium'
          aria-live='polite'
        >
          {titleOf(path)}
        </h3>
      </header>
      <nav
        aria-label='Levels'
        className='hairline-b border-border flex h-8 shrink-0 items-center gap-0.5 overflow-hidden px-2'
      >
        {crumbs.map((crumb, depth) => (
          <span key={depth} className='flex items-center'>
            {depth > 0 && (
              <ChevronRightIcon className='text-muted-foreground/60 size-3' />
            )}
            <button
              type='button'
              className={CRUMB}
              disabled={depth === path.length}
              onClick={() => setBrowser(cutTo(browser, depth))}
            >
              {titleOf(crumb)}
            </button>
          </span>
        ))}
      </nav>
      {load === 'ready' && (
        <Level
          key={keyOf(path)}
          path={path}
          chosen={chosen}
          onStep={(index) => setBrowser(steppedOf(browser, index))}
        />
      )}
      {load === 'waiting' && (
        <div role='status' aria-label='Loading the places' className={SLIDE}>
          {GHOSTS.map((ghost) => (
            <div key={ghost} className='flex h-11 items-center px-3'>
              <Skeleton className={cn('h-3 rounded-full', ghost)} />
            </div>
          ))}
        </div>
      )}
      {load === 'failed' && (
        <div
          role='alert'
          className='flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center'
        >
          <CircleAlertIcon className='text-destructive-ink size-5' />
          <p className='text-muted-foreground max-w-56 text-[13px] text-pretty'>
            This list did not arrive. The connection may be slow.
          </p>
          <Button
            variant='outline'
            onClick={() => setBrowser({ ...browser, load: 'waiting' })}
          >
            <RotateCcwIcon />
            Try again
          </Button>
        </div>
      )}
      <footer className='hairline-t border-border flex h-10 shrink-0 items-center px-3'>
        <p role='status' className='text-muted-foreground truncate text-xs'>
          {messageOf(chosen)}
        </p>
      </footer>
    </section>
  );
}
