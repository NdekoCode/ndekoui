'use client';

import { useEffect, useRef, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { Orders, Positions } from './account';
import { DepthBook } from './depth-book';
import { useKeptFocus } from './dom';
import { DeskHeader, PaneTabs } from './header';
import { paneLookOf } from './looks';
import { firstDesk, tick } from './model';
import { PriceChart } from './price-chart';
import { Ticket } from './ticket';
import { Watchlist } from './watchlist';

const TICK_MS = 1000;

const PANEL = 'bg-card min-h-0 min-w-0 flex-col overflow-hidden rounded-lg';

export default function App08() {
  const [desk, act] = useState(firstDesk);
  const mainRef = useRef<HTMLElement>(null);
  const keepFocus = useKeptFocus(mainRef);
  const { isRunning, pane } = desk;

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => act(tick), TICK_MS);
    return () => clearInterval(timer);
  }, [isRunning]);

  return (
    <div
      tabIndex={-1}
      onClick={keepFocus}
      className='bg-sidebar text-foreground @container h-dvh min-h-[40rem] w-full overflow-hidden outline-none'
    >
      <div className='flex h-full flex-col gap-1 p-1'>
        <DeskHeader desk={desk} act={act} />
        <main
          ref={mainRef}
          tabIndex={-1}
          className='grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] gap-1 outline-none @5xl:grid-cols-[14rem_minmax(0,1fr)_15rem_17rem] @5xl:grid-rows-[minmax(0,1.6fr)_minmax(0,1fr)]'
        >
          <section
            aria-label='Watchlist'
            className={cn(
              PANEL,
              '@5xl:row-span-2',
              paneLookOf('markets', pane)
            )}
          >
            <Watchlist desk={desk} act={act} />
          </section>
          <section
            aria-label='Chart'
            className={cn(PANEL, paneLookOf('chart', pane))}
          >
            <PriceChart desk={desk} act={act} />
          </section>
          <section
            aria-label='Order book'
            className={cn(PANEL, paneLookOf('book', pane))}
          >
            <DepthBook desk={desk} act={act} />
          </section>
          <section
            aria-label='Order ticket'
            className={cn(PANEL, 'overflow-y-auto', paneLookOf('trade', pane))}
          >
            <Ticket desk={desk} act={act} />
          </section>
          <section
            aria-label='Account'
            className={cn(
              PANEL,
              'overflow-y-auto @5xl:col-span-3 @5xl:flex-row',
              paneLookOf('account', pane)
            )}
          >
            <div className='@container min-w-0 flex-1 @5xl:overflow-y-auto'>
              <Positions desk={desk} act={act} />
            </div>
            <div className='min-w-0 @5xl:w-80 @5xl:overflow-y-auto'>
              <Orders desk={desk} act={act} />
            </div>
          </section>
        </main>
        <PaneTabs desk={desk} act={act} />
        <LiveRegion message={desk.spoken} />
      </div>
    </div>
  );
}
