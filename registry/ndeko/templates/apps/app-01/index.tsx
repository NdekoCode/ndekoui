'use client';

import { useEffect, useRef, useState } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import { MenuIcon, PlaylistIcon, SearchIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { Input } from '@/registry/ndeko/ui/input';
import { Kbd } from '@/registry/ndeko/ui/kbd';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { focusLater, hasCommand, holdTyping, isInside } from './dom';
import {
  next,
  previous,
  seek,
  tick,
  toggle,
  toggleMute,
  toggleShuffle,
} from './model';
import { NavRail } from './nav-rail';
import { NowPlaying } from './now-playing';
import { PageView } from './pages';
import { SidePanel } from './side-panel';
import { Sound } from './sound';
import { useStore, type Store } from './store';

const SHEETS_BELOW_REM = 56;

const TICK_MS = 500;

const TICK_SECONDS = 0.5;

const SEEK_STEP = 10;

const ROOT =
  'bg-sidebar text-foreground @container h-dvh min-h-[40rem] w-full outline-none';

const MAIN =
  'bg-background @4xl:hairline-ring @4xl:ring-border flex min-w-0 flex-1 flex-col overflow-clip @4xl:rounded-xl @4xl:shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

function seekBy({ act }: Store, seconds: number) {
  act((player) => seek(player, player.elapsed + seconds));
}

const SHORTCUTS = new Map<string, (store: Store) => void>([
  ['k', ({ act }) => act(toggle)],
  ['j', (store) => seekBy(store, -SEEK_STEP)],
  ['l', (store) => seekBy(store, SEEK_STEP)],
  ['n', ({ act }) => act(next)],
  ['p', ({ act }) => act(previous)],
  ['s', ({ act }) => act(toggleShuffle)],
  ['m', ({ act }) => act(toggleMute)],
  ['/', () => focusLater('[data-music-search]')],
]);

type TopBarProps = {
  store: Store;
  onOpenNav: () => void;
  onOpenQueue: () => void;
};

function TopBar({ store, onOpenNav, onOpenQueue }: TopBarProps) {
  const { player, act } = store;

  function search(query: string) {
    act((current) => ({ ...current, query }));
  }

  function press(event: React.KeyboardEvent) {
    holdTyping(event);
    if (event.key === 'Escape') {
      search('');
    }
  }

  return (
    <header className='flex shrink-0 items-center gap-2 px-3 pt-3 @4xl:px-4'>
      <Button
        variant='ghost'
        size='icon'
        className='@4xl:hidden'
        aria-label='Open the library'
        data-sheet-open='library'
        onClick={onOpenNav}
      >
        <MenuIcon />
      </Button>
      <div role='search' className='relative min-w-0 flex-1 @4xl:max-w-sm'>
        <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
        <Input
          type='search'
          data-music-search='true'
          aria-label='Search songs, albums and artists'
          placeholder='Search your music'
          className='ps-8 pe-9'
          value={player.query}
          onValueChange={search}
          onKeyDown={press}
        />
        <Kbd className='pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 @max-md:hidden'>
          /
        </Kbd>
      </div>
      <Button
        variant='ghost'
        size='icon'
        className='@4xl:hidden'
        aria-label='Open the queue and lyrics'
        data-sheet-open='queue'
        onClick={onOpenQueue}
      >
        <PlaylistIcon />
      </Button>
    </header>
  );
}

export default function App01() {
  const rootRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(rootRef, SHEETS_BELOW_REM);
  const store = useStore();
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const { player, act } = store;
  const { isPlaying, panel } = player;
  const isNavShown = isNarrow && player.isNavOpen;
  const isQueueShown = isNarrow && isQueueOpen;
  const isBehind = isNavShown || isQueueShown;

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    const beat = () => act((current) => tick(current, TICK_SECONDS));
    const timer = setInterval(beat, TICK_MS);
    return () => clearInterval(timer);
  }, [isPlaying, act]);

  function press(event: React.KeyboardEvent) {
    const isIgnored = hasCommand(event) || !isInside(event);
    if (isIgnored) {
      return;
    }
    const shortcut = SHORTCUTS.get(event.key);
    if (shortcut) {
      shortcut(store);
      event.preventDefault();
    }
  }

  function openNav() {
    act((current) => ({ ...current, isNavOpen: true }));
    focusLater('[data-sheet-close="library"]');
  }

  function closeNav() {
    act((current) => ({ ...current, isNavOpen: false }));
    focusLater('[data-sheet-open="library"]');
  }

  function openQueue() {
    setIsQueueOpen(true);
    focusLater('[data-sheet-close="queue"]');
  }

  function closeQueue() {
    setIsQueueOpen(false);
    focusLater('[data-sheet-open="queue"]');
  }

  return (
    <div ref={rootRef} className={ROOT} tabIndex={-1} onKeyDown={press}>
      <div className='relative flex h-full flex-col overflow-hidden'>
        <div inert={isBehind} className='flex min-h-0 flex-1 flex-col'>
          <div className='flex min-h-0 flex-1 gap-2 @4xl:px-2 @4xl:pt-2'>
            <aside
              aria-label='Library'
              className='hidden w-56 shrink-0 @4xl:flex'
            >
              <NavRail store={store} />
            </aside>
            <main className={MAIN}>
              <TopBar
                store={store}
                onOpenNav={openNav}
                onOpenQueue={openQueue}
              />
              <PageView store={store} />
            </main>
            {panel && (
              <aside
                aria-label='Queue and lyrics'
                className='hidden w-72 shrink-0 p-1 transition-opacity duration-200 @4xl:flex starting:opacity-0'
              >
                <SidePanel store={store} panel={panel} />
              </aside>
            )}
          </div>
          <NowPlaying store={store} />
        </div>
        <InlineSheet
          name='library'
          label='Library'
          closeLabel='Close the library'
          side='start'
          isOpen={isNavShown}
          className='@4xl:hidden'
          panelClassName='bg-sidebar gap-1 p-3'
          onClose={closeNav}
        >
          {isNarrow && <NavRail store={store} />}
        </InlineSheet>
        <InlineSheet
          name='queue'
          label='Queue and lyrics'
          closeLabel='Close the queue'
          side='bottom'
          isOpen={isQueueShown}
          className='@4xl:hidden'
          panelClassName='bg-sidebar h-[80%] gap-1 p-3'
          onClose={closeQueue}
        >
          {isNarrow && <SidePanel store={store} panel={panel ?? 'queue'} />}
        </InlineSheet>
        <Sound store={store} />
        <LiveRegion message={player.message} />
      </div>
    </div>
  );
}
