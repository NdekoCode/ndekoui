'use client';

import { useEffect, useRef } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import { MenuIcon, ShareIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { Button } from '@/registry/ndeko/ui/button';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { focusLater, hasCommand, holdTyping, isInside } from './dom';
import { Insights } from './insights';
import { Meetings } from './meetings';
import {
  discard,
  finish,
  mark,
  openMeetingOf,
  rename,
  stop,
  tick,
  toggle,
  type Tab,
} from './model';
import { RecorderBar } from './recorder-bar';
import { ShareDialog } from './share-dialog';
import { useStore, type Store } from './store';
import { Transcript } from './transcript';

const SHEETS_BELOW_REM = 56;

const TICK_MS = 250;

const TICK_SECONDS = 0.25;

const WRITING_MS = 1800;

const ROOT =
  'bg-background text-foreground @container h-dvh min-h-[40rem] w-full outline-none';

const PANEL = 'min-h-0 min-w-0 flex-col overflow-y-auto @4xl:flex';

const TABS: readonly Segment<Tab>[] = [
  { value: 'transcript', label: 'Transcript' },
  { value: 'notes', label: 'Summary' },
];

const SHORTCUTS = new Map([
  ['r', toggle],
  ['b', mark],
  ['f', stop],
]);

function shownWhen(isShown: boolean) {
  if (isShown) {
    return 'flex flex-1';
  }
  return 'hidden';
}

type MeetingHeaderProps = {
  store: Store;
  onOpenList: () => void;
};

function MeetingHeader({ store, onOpenList }: MeetingHeaderProps) {
  const { recorder, act } = store;
  const title = openMeetingOf(recorder)?.title ?? '';

  function changeTitle(event: React.ChangeEvent<HTMLInputElement>) {
    const { value } = event.target;
    act((current) => rename(current, value));
  }

  function changeTab(tab: Tab) {
    act((current) => ({ ...current, tab }));
  }

  function openSharing() {
    act((current) => ({ ...current, isSharing: true }));
  }

  return (
    <header className='flex shrink-0 flex-col gap-2 px-3 pt-3 pb-2 @4xl:px-6'>
      <div className='flex items-center gap-1.5'>
        <Button
          variant='ghost'
          size='icon'
          className='@4xl:hidden'
          aria-label='Open the meetings'
          data-sheet-open='meetings'
          onClick={onOpenList}
        >
          <MenuIcon />
        </Button>
        <input
          type='text'
          aria-label='Meeting title'
          placeholder='Untitled meeting'
          className='hover:bg-foreground/[0.04] focus:bg-foreground/[0.04] placeholder:text-muted-foreground -mx-2 min-w-0 flex-1 truncate rounded-md bg-transparent px-2 py-1 text-base font-semibold transition-colors duration-150 outline-none'
          value={title}
          onChange={changeTitle}
          onKeyDown={holdTyping}
        />
        <Button
          variant='outline'
          size='sm'
          className='ms-2'
          onClick={openSharing}
        >
          <ShareIcon />
          Share
        </Button>
      </div>
      <Segments
        label='Meeting view'
        value={recorder.tab}
        segments={TABS}
        onValueChange={changeTab}
        className='@4xl:hidden'
      />
    </header>
  );
}

function DiscardDialog({ store }: { store: Store }) {
  const { recorder, act } = store;

  function changeOpen(isDiscarding: boolean) {
    act((current) => ({ ...current, isDiscarding }));
  }

  return (
    <AlertDialog open={recorder.isDiscarding} onOpenChange={changeOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Discard this recording?</AlertDialogTitle>
          <AlertDialogDescription>
            The sound and the transcript are deleted. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep recording</AlertDialogCancel>
          <AlertDialogAction variant='destructive' onClick={() => act(discard)}>
            Discard it
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default function App03() {
  const rootRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(rootRef, SHEETS_BELOW_REM);
  const store = useStore();
  const { recorder, act } = store;
  const { phase, tab } = recorder;
  const isListShown = isNarrow && recorder.isListOpen;

  useEffect(() => {
    if (phase !== 'recording') {
      return;
    }
    const beat = () => act((current) => tick(current, TICK_SECONDS));
    const timer = setInterval(beat, TICK_MS);
    return () => clearInterval(timer);
  }, [phase, act]);

  useEffect(() => {
    if (phase !== 'writing') {
      return;
    }
    const timer = setTimeout(() => act(finish), WRITING_MS);
    return () => clearTimeout(timer);
  }, [phase, act]);

  function press(event: React.KeyboardEvent) {
    const isIgnored = hasCommand(event) || !isInside(event);
    if (isIgnored) {
      return;
    }
    const shortcut = SHORTCUTS.get(event.key);
    if (shortcut) {
      act(shortcut);
      event.preventDefault();
    }
  }

  function openList() {
    act((current) => ({ ...current, isListOpen: true }));
    focusLater('[data-sheet-close="meetings"]');
  }

  function closeList() {
    act((current) => ({ ...current, isListOpen: false }));
    focusLater('[data-sheet-open="meetings"]');
  }

  return (
    <div ref={rootRef} className={ROOT} tabIndex={-1} onKeyDown={press}>
      <div className='relative flex h-full overflow-hidden'>
        <div inert={isListShown} className='flex min-w-0 flex-1'>
          <aside
            aria-label='Meetings'
            className='bg-sidebar hidden w-64 shrink-0 p-3 @4xl:flex'
          >
            <Meetings store={store} />
          </aside>
          <main className='relative flex min-w-0 flex-1 flex-col'>
            <MeetingHeader store={store} onOpenList={openList} />
            <div className='flex min-h-0 flex-1'>
              <section
                aria-label='Transcript'
                className={cn(
                  PANEL,
                  '@4xl:flex-1',
                  shownWhen(tab === 'transcript')
                )}
              >
                <Transcript store={store} />
              </section>
              <section
                aria-label='Summary and actions'
                className={cn(
                  PANEL,
                  'px-3 pt-2 @4xl:w-80 @4xl:flex-none',
                  shownWhen(tab === 'notes')
                )}
              >
                <Insights store={store} />
              </section>
            </div>
            <div className='pointer-events-none absolute inset-x-3 bottom-5 flex justify-center'>
              <RecorderBar store={store} />
            </div>
          </main>
        </div>
        <InlineSheet
          name='meetings'
          label='Meetings'
          closeLabel='Close the meetings'
          side='start'
          isOpen={isListShown}
          className='@4xl:hidden'
          panelClassName='bg-sidebar gap-1 p-3'
          onClose={closeList}
        >
          {isNarrow && <Meetings store={store} />}
        </InlineSheet>
        <LiveRegion message={recorder.message} />
      </div>
      <ShareDialog store={store} />
      <DiscardDialog store={store} />
    </div>
  );
}
