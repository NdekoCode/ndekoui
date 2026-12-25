'use client';

import { useRef } from 'react';

import { useIsNarrow } from '@/registry/ndeko/hooks/use-is-narrow';
import { InlineSheet } from '@/registry/ndeko/ui/inline-sheet';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { TODAY } from './data';
import { DayAgenda } from './day-agenda';
import { focusLater, hasCommand, isInside } from './dom';
import { EventForm } from './event-form';
import { goTo, step } from './model';
import { Sidebar, startEvent } from './sidebar';
import { useStore, type Store } from './store';
import { TimeGrid } from './time-grid';
import { Toolbar } from './toolbar';

const SHEETS_BELOW_REM = 56;

const ROOT =
  'bg-background text-foreground @container h-dvh min-h-[40rem] w-full outline-none';

const SHORTCUTS: Record<string, ((store: Store) => void) | undefined> = {
  n: startEvent,
  t: ({ act }) => act((agenda) => goTo(agenda, TODAY)),
  j: ({ act }) => act((agenda) => step(agenda, true)),
  k: ({ act }) => act((agenda) => step(agenda, false)),
  w: ({ act }) => act((agenda) => ({ ...agenda, view: 'week' })),
  d: ({ act }) => act((agenda) => ({ ...agenda, view: 'day' })),
};

export default function App05() {
  const rootRef = useRef<HTMLDivElement>(null);
  const isNarrow = useIsNarrow(rootRef, SHEETS_BELOW_REM);
  const store = useStore();
  const { agenda, act } = store;
  const isNavShown = isNarrow && agenda.isNavOpen;

  function press(event: React.KeyboardEvent) {
    const isOutside = !isInside(event);
    const { isWriting } = store.peek();
    const isIgnored = hasCommand(event) || isOutside || isWriting;
    if (isIgnored) {
      return;
    }
    const shortcut = SHORTCUTS[event.key];
    if (shortcut) {
      shortcut(store);
      event.preventDefault();
    }
  }

  function closeNav() {
    act((agenda) => ({ ...agenda, isNavOpen: false }));
    focusLater('[data-sheet-open="calendars"]');
  }

  return (
    <div ref={rootRef} className={ROOT} tabIndex={-1} onKeyDown={press}>
      <div className='relative flex h-full overflow-hidden'>
        <div inert={isNavShown} className='flex min-w-0 flex-1'>
          <aside
            aria-label='Calendars'
            className='bg-sidebar flex w-60 shrink-0 p-3 @max-4xl:hidden'
          >
            <Sidebar store={store} />
          </aside>
          <main className='flex min-w-0 flex-1 flex-col'>
            <Toolbar store={store} isNarrow={isNarrow} />
            {isNarrow && <DayAgenda store={store} />}
            {!isNarrow && <TimeGrid store={store} />}
          </main>
        </div>
        <InlineSheet
          name='calendars'
          label='Calendars'
          closeLabel='Close the calendars'
          side='start'
          isOpen={isNavShown}
          className='@4xl:hidden'
          panelClassName='bg-sidebar gap-1 p-3'
          onClose={closeNav}
        >
          {isNarrow && <Sidebar store={store} />}
        </InlineSheet>
        <LiveRegion message={agenda.message} />
      </div>
      <EventForm store={store} />
    </div>
  );
}
