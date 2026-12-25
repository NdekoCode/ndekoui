'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { FIRST_RUNS } from './data';
import { Files } from './files';
import {
  deskOf,
  isWorking,
  withKey,
  withTick,
  type Desk,
  type Pane,
} from './model';
import { PaneBar } from './pane-bar';
import { RunView } from './run-view';
import { Tasks } from './tasks';

const TICK_MS = 1_100;

const FIRST_DESK: Desk = deskOf(FIRST_RUNS);

function paneLookOf(isShown: boolean) {
  if (isShown) {
    return '';
  }
  return 'hidden';
}

export default function App19() {
  const [desk, setDesk] = useState(FIRST_DESK);
  const { pane, spoken } = desk;
  const shouldTick = isWorking(desk);

  useEffect(() => {
    if (!shouldTick) {
      return;
    }
    const timer = setInterval(() => setDesk(withTick), TICK_MS);
    return () => clearInterval(timer);
  }, [shouldTick]);

  function actOnKey(event: React.KeyboardEvent) {
    const isCommand = event.ctrlKey || event.metaKey;
    if (isCommand) {
      return;
    }
    const { key } = event;
    setDesk((current) => withKey(current, key));
  }

  function changePane(next: Pane) {
    setDesk((current) => ({ ...current, pane: next }));
  }

  return (
    <div
      tabIndex={-1}
      onKeyDown={actOnKey}
      className='bg-sidebar text-foreground @container flex h-dvh min-h-[40rem] w-full flex-col overflow-hidden outline-none'
    >
      <div className='flex min-h-0 flex-1 @3xl:grid @3xl:grid-cols-[18rem_minmax(0,1fr)] @3xl:grid-rows-[minmax(0,1fr)_auto] @5xl:grid-cols-[18rem_minmax(0,1fr)_18rem] @5xl:grid-rows-[minmax(0,1fr)]'>
        <aside
          aria-label='Tasks'
          className={cn(
            'min-h-0 w-full min-w-0 @3xl:col-start-1 @3xl:row-start-1 @3xl:block',
            paneLookOf(pane === 'Tasks')
          )}
        >
          <Tasks desk={desk} setDesk={setDesk} />
        </aside>
        <main
          className={cn(
            'bg-card @3xl:hairline-ring @3xl:ring-border min-h-0 min-w-0 flex-1 @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1 @3xl:my-3 @3xl:mr-3 @3xl:block @3xl:rounded-xl @3xl:shadow-[0_1px_2px_rgb(0_0_0/0.04)] @5xl:row-span-1 @5xl:mr-0',
            paneLookOf(pane === 'Run')
          )}
        >
          <RunView desk={desk} setDesk={setDesk} />
        </main>
        <aside
          aria-label='Files'
          className={cn(
            'min-h-0 w-full min-w-0 @3xl:col-start-1 @3xl:row-start-2 @3xl:block @3xl:max-h-80 @3xl:overflow-y-auto @5xl:col-start-3 @5xl:row-start-1 @5xl:max-h-none',
            paneLookOf(pane === 'Files')
          )}
        >
          <Files desk={desk} setDesk={setDesk} />
        </aside>
      </div>
      <PaneBar value={pane} onChange={changePane} />
      <LiveRegion message={spoken} />
    </div>
  );
}
