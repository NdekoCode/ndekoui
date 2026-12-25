'use client';

import { useState } from 'react';

import { PauseIcon, PlayIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  moneyOf,
  percentChangeOf,
  signedMoneyOf,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';

import {
  HoldingTable,
  linesOf,
  movedTodayOf,
  SectorStrip,
  totalOf,
  valueOf,
} from './holdings';
import { DayImpact } from './impact';
import { useLiveBoard } from './live';
import { MarginCard } from './margin';
import { Panel, SIMULATED } from './panel';
import { Performance } from './performance';

const PAGE = '@container mx-auto w-full max-w-6xl p-4 sm:p-6';

const GRID = 'grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem]';

export default function TradingBlock02() {
  const [isRunning, setIsRunning] = useState(true);
  const [sector, setSector] = useState<string | null>(null);
  const board = useLiveBoard(isRunning);
  const lines = linesOf(board);
  const worth = totalOf(lines, valueOf);
  const moved = totalOf(lines, movedTodayOf);

  return (
    <div className={PAGE}>
      <header className='flex flex-wrap items-end justify-between gap-4 pb-5'>
        <div>
          <h2 className='text-muted-foreground text-[13px]'>Portfolio</h2>
          <p className='text-3xl leading-10 font-semibold tabular-nums'>
            {moneyOf(worth)}
          </p>
          <p className='flex items-center gap-2 text-[13px]'>
            <TrendText value={moved} text={signedMoneyOf(moved)} />
            <TrendText value={percentChangeOf(worth - moved, worth)} isChip />
            <span className='text-muted-foreground'>today</span>
          </p>
        </div>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setIsRunning(!isRunning)}
        >
          {isRunning && (
            <>
              <PauseIcon className='size-3.5' />
              Pause prices
            </>
          )}
          {!isRunning && (
            <>
              <PlayIcon className='size-3.5' />
              Resume prices
            </>
          )}
        </Button>
      </header>
      <div className={GRID}>
        <Performance />
        <DayImpact lines={lines} />
        <Panel title='Holdings' note={SIMULATED}>
          <SectorStrip lines={lines} sector={sector} onSector={setSector} />
          <HoldingTable lines={lines} sector={sector} />
        </Panel>
        <MarginCard />
      </div>
    </div>
  );
}
