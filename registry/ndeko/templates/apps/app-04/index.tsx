'use client';

import { useEffect, useRef } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import { XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { closeThread } from './composer';
import { Conversation } from './conversation';
import { focusLater, hasCommand, isInside } from './dom';
import { receive, stepRoom, tick } from './model';
import { Sidebar } from './sidebar';
import { useStore, type Store } from './store';
import { ThreadPanel } from './thread-panel';

const SHEETS_BELOW_REM = 56;

const TICK_MS = 250;

const TICK_SECONDS = 0.25;

const REPLY_MS = 2200;

const ROOT =
  'bg-background text-foreground @container h-dvh min-h-[40rem] w-full outline-none';

function shownWhen(isShown: boolean) {
  if (isShown) {
    return 'flex';
  }
  return 'hidden';
}

const ALT_SHORTCUTS: Record<string, (store: Store) => void> = {
  ArrowUp: ({ act }) => act((chat) => stepRoom(chat, false)),
  ArrowDown: ({ act }) => act((chat) => stepRoom(chat, true)),
};

const SHORTCUTS: Record<string, (store: Store) => void> = {
  '/': () => focusLater('[data-chat-search]'),
};

function shortcutOf(event: React.KeyboardEvent) {
  if (event.altKey) {
    return ALT_SHORTCUTS[event.key];
  }
  return SHORTCUTS[event.key];
}

export default function App04() {
  const rootRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(rootRef, SHEETS_BELOW_REM);
  const store = useStore();
  const { chat, act } = store;
  const { thread, isChatting, awaited } = chat;
  const isTicking = chat.isPlaying || chat.recording !== null;
  const hasThread = thread !== null;
  const isSheetAllowed = isNarrow && isChatting;
  const isSheetShown = isSheetAllowed && hasThread;
  const hasSideThread = !isNarrow && hasThread;

  useEffect(() => {
    if (!isTicking) {
      return;
    }
    const beat = () => act((chat) => tick(chat, TICK_SECONDS));
    const timer = setInterval(beat, TICK_MS);
    return () => clearInterval(timer);
  }, [isTicking, act]);

  useEffect(() => {
    if (!awaited) {
      return;
    }
    const timer = setTimeout(() => act(receive), REPLY_MS);
    return () => clearTimeout(timer);
  }, [awaited, act]);

  function press(event: React.KeyboardEvent) {
    const isIgnored = hasCommand(event) || !isInside(event);
    if (isIgnored) {
      return;
    }
    const shortcut = shortcutOf(event);
    if (shortcut) {
      shortcut(store);
      event.preventDefault();
    }
  }

  return (
    <div ref={rootRef} className={ROOT} tabIndex={-1} onKeyDown={press}>
      <div className='relative flex h-full overflow-hidden'>
        <div inert={isSheetShown} className='flex min-w-0 flex-1'>
          <aside
            aria-label='Channels and people'
            className={cn(
              'bg-sidebar w-full shrink-0 @4xl:flex @4xl:w-60',
              shownWhen(!isChatting)
            )}
          >
            <Sidebar store={store} />
          </aside>
          <main
            className={cn(
              'min-w-0 flex-1 flex-col @4xl:flex',
              shownWhen(isChatting)
            )}
          >
            <Conversation store={store} />
          </main>
          {hasSideThread && (
            <aside
              aria-label='Thread'
              className='bg-foreground/[0.015] flex w-80 shrink-0 flex-col transition-opacity duration-200 @max-4xl:hidden starting:opacity-0'
            >
              <div className='flex h-14 shrink-0 items-center justify-between px-4'>
                <h2 className='text-sm font-semibold'>Thread</h2>
                <Button
                  variant='ghost'
                  size='icon-sm'
                  aria-label='Close the thread'
                  onClick={() => closeThread(store)}
                >
                  <XIcon />
                </Button>
              </div>
              <ThreadPanel store={store} parent={thread} />
            </aside>
          )}
        </div>
        <InlineSheet
          name='thread'
          label='Thread'
          closeLabel='Close the thread'
          side='bottom'
          isOpen={isSheetShown}
          className='@4xl:hidden'
          panelClassName='bg-background h-[85%] p-1'
          onClose={() => closeThread(store)}
        >
          {isSheetShown && <ThreadPanel store={store} parent={thread} />}
        </InlineSheet>
        <LiveRegion message={chat.message} />
      </div>
    </div>
  );
}
