'use client';

import { useState } from 'react';

import {
  EyeIcon,
  PauseIcon,
  PlayIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  figureOf,
  Sparkline,
  TrendText,
  type Trend,
} from '@/registry/ndeko/ui/sparkline';

import {
  changeOf,
  flashClassOf,
  freshTrendOf,
  quoteOf,
  useLiveBoard,
  type Quote,
} from './_parts/live';
import { dayValuesOf, LISTINGS } from './_parts/market';
import { Panel, SIMULATED, SymbolCell } from './_parts/panel';

const SPARK_POINTS = 32;

const ROW =
  'group/row hover:bg-foreground/[0.03] relative grid h-14 grid-cols-[minmax(0,1fr)_5.5rem_1.75rem] @xs:grid-cols-[minmax(0,1fr)_4.5rem_5.5rem_1.75rem] items-center gap-3 rounded-md px-2 transition-colors duration-150';

const REMOVE =
  'text-muted-foreground opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-focus-within/row:opacity-100 sm:group-hover/row:opacity-100';

const EMPTY =
  'flex h-56 flex-col items-center justify-center gap-3 px-6 text-center transition-opacity duration-200 starting:opacity-0';

const FIRST_LISTINGS = LISTINGS.slice(0, 6);

const FIRST_SYMBOLS = FIRST_LISTINGS.map((listing) => listing.symbol);

type Shown = 'all' | 'rising' | 'falling';

const FILTERS: readonly Segment<Shown>[] = [
  { value: 'all', label: 'All' },
  { value: 'rising', label: 'Rising' },
  { value: 'falling', label: 'Falling' },
];

function isShown(shown: Shown, change: number) {
  switch (shown) {
    case 'all':
      return true;
    case 'rising':
      return change > 0;
    case 'falling':
      return change < 0;
  }
}

function emptyWordsOf(hasSymbols: boolean) {
  if (hasSymbols) {
    return 'No symbol moves that way right now';
  }
  return 'Your watchlist is empty';
}

function pauseLabelOf(isRunning: boolean) {
  if (isRunning) {
    return 'Pause live prices';
  }
  return 'Resume live prices';
}

type WatchRowProps = {
  quote: Quote;
  freshTrend: Trend | undefined;
  onRemove: (symbol: string) => void;
};

function WatchRow({ quote, freshTrend, onRemove }: WatchRowProps) {
  const { listing, price } = quote;
  const { symbol, name } = listing;

  return (
    <li className={ROW}>
      <SymbolCell symbol={symbol} name={name} />
      <Sparkline
        values={dayValuesOf(listing, SPARK_POINTS)}
        label={`${symbol} today`}
        isArea
        className='hidden @xs:block'
      />
      <span className='flex flex-col items-end gap-0.5 text-[13px] tabular-nums'>
        <span className={cn('px-1 font-medium', flashClassOf(freshTrend))}>
          {figureOf(price, 2)}
        </span>
        <TrendText value={changeOf(quote)} className='px-1 text-xs' />
      </span>
      <Button
        variant='ghost'
        size='icon-sm'
        className={REMOVE}
        aria-label={`Remove ${symbol} from the watchlist`}
        onClick={() => onRemove(symbol)}
      >
        <XIcon className='size-3.5' />
      </Button>
    </li>
  );
}

export default function Trading01() {
  const [isRunning, setIsRunning] = useState(true);
  const [symbols, setSymbols] = useState(FIRST_SYMBOLS);
  const [shown, setShown] = useState<Shown>('all');
  const [spoken, setSpoken] = useState('');
  const board = useLiveBoard(isRunning);

  const quotes = symbols.map((symbol) => quoteOf(board, symbol));
  const rows = quotes.filter((quote) => isShown(shown, changeOf(quote)));

  const remove = (symbol: string) => {
    setSymbols(symbols.filter((kept) => kept !== symbol));
    setSpoken(`${symbol} removed from the watchlist`);
  };

  const restore = () => {
    setSymbols(FIRST_SYMBOLS);
    setShown('all');
    setSpoken('Watchlist restored');
  };

  return (
    <Panel
      title='Watchlist'
      note={SIMULATED}
      className='max-w-md'
      actions={
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={pauseLabelOf(isRunning)}
          onClick={() => setIsRunning(!isRunning)}
        >
          {isRunning && <PauseIcon />}
          {!isRunning && <PlayIcon />}
        </Button>
      }
    >
      <div className='px-4 pb-2'>
        <Segments
          value={shown}
          segments={FILTERS}
          label='Symbols shown'
          className='w-full'
          onValueChange={setShown}
        />
      </div>
      {rows.length === 0 ? (
        <div className={EMPTY}>
          <span className='keycap-3d text-muted-foreground flex size-9 items-center justify-center rounded-lg'>
            <EyeIcon className='size-4' />
          </span>
          <p className='text-[13px] font-medium'>
            {emptyWordsOf(symbols.length > 0)}
          </p>
          <Button variant='outline' size='sm' onClick={restore}>
            Show the starting list
          </Button>
        </div>
      ) : (
        <ul className='@container flex flex-col px-2 pb-2'>
          {rows.map((quote) => (
            <WatchRow
              key={quote.listing.symbol}
              quote={quote}
              freshTrend={freshTrendOf(board, quote.listing.symbol)}
              onRemove={remove}
            />
          ))}
        </ul>
      )}
      <LiveRegion message={spoken} />
    </Panel>
  );
}
