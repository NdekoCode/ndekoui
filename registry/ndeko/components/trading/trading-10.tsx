'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  compactOf,
  figureOf,
  trendOf,
  TrendText,
  type Trend,
} from '@/registry/ndeko/ui/sparkline';

import { changeOf, useLiveBoard, type Quote } from './_parts/live';
import { Panel, SIMULATED, SymbolCell } from './_parts/panel';

const ROW =
  'absolute inset-x-0 top-0 grid h-14 grid-cols-[1.25rem_minmax(0,1fr)_5rem] items-center gap-3 px-4 transition-[transform,opacity] duration-300 ease-(--ease-in-out-strong) motion-reduce:transition-opacity @sm:grid-cols-[1.25rem_minmax(0,1fr)_auto_5rem]';

const ROW_HEIGHT = 56;

const SHOWN = 5;

const BAR_TRACK =
  'bg-foreground/[0.06] relative block h-1 w-20 overflow-hidden rounded-full';

const BAR =
  'absolute inset-0 origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const BAR_COLORS: Record<Trend, string> = {
  up: 'bg-success',
  down: 'bg-destructive',
  flat: 'bg-foreground/30',
};

type Ranking = 'gainers' | 'losers' | 'active';

const RANKING_SEGMENTS: readonly Segment<Ranking>[] = [
  { value: 'gainers', label: 'Gainers' },
  { value: 'losers', label: 'Losers' },
  { value: 'active', label: 'Most traded' },
];

const LIST_LABELS: Record<Ranking, string> = {
  gainers: 'Largest rises today',
  losers: 'Largest falls today',
  active: 'Most traded today',
};

function scoreOf(quote: Quote, ranking: Ranking) {
  switch (ranking) {
    case 'gainers':
      return changeOf(quote);
    case 'losers':
      return -changeOf(quote);
    case 'active':
      return quote.listing.volume;
  }
}

function rankedOf(quotes: readonly Quote[], ranking: Ranking) {
  return quotes.toSorted(
    (left, right) => scoreOf(right, ranking) - scoreOf(left, ranking)
  );
}

function shareOf(score: number, best: number) {
  const share = score / Math.max(best, 0.01);
  return Math.min(Math.max(share, 0), 1);
}

function rowStyleOf(rank: number): React.CSSProperties {
  const top = Math.min(rank, SHOWN) * ROW_HEIGHT;
  const transform = `translateY(${top}px)`;
  if (rank >= SHOWN) {
    return { transform, opacity: 0, visibility: 'hidden' };
  }
  return { transform, opacity: 1, visibility: 'visible' };
}

type MoverRowProps = {
  quote: Quote;
  rank: number;
  share: number;
};

function MoverRow({ quote, rank, share }: MoverRowProps) {
  const { listing, price } = quote;
  const change = changeOf(quote);
  const isHidden = rank >= SHOWN;

  return (
    <li
      className={ROW}
      style={rowStyleOf(rank)}
      aria-hidden={isHidden || undefined}
    >
      <span className='text-muted-foreground text-xs tabular-nums'>
        {rank + 1}
      </span>
      <SymbolCell symbol={listing.symbol} name={listing.name} />
      <span className='hidden flex-col items-end gap-1.5 @sm:flex'>
        <span className='text-muted-foreground text-xs tabular-nums'>
          {`${compactOf(listing.volume)} shares`}
        </span>
        <span aria-hidden='true' className={BAR_TRACK}>
          <span
            className={cn(BAR, BAR_COLORS[trendOf(change)])}
            style={{ transform: `scaleX(${share.toFixed(3)})` }}
          />
        </span>
      </span>
      <span className='flex flex-col items-end gap-0.5 text-[13px] font-medium tabular-nums'>
        {figureOf(price, 2)}
        <TrendText value={change} className='text-xs' />
      </span>
    </li>
  );
}

export default function Trading10() {
  const [ranking, setRanking] = useState<Ranking>('gainers');
  const board = useLiveBoard();
  const ranked = rankedOf(board.quotes, ranking);
  const best = scoreOf(ranked[0], ranking);

  return (
    <Panel title='Market movers' note={SIMULATED} className='max-w-md'>
      <div className='px-4 pb-2'>
        <Segments
          value={ranking}
          segments={RANKING_SEGMENTS}
          label='Ranking'
          className='w-full'
          onValueChange={setRanking}
        />
      </div>
      <ol
        aria-label={LIST_LABELS[ranking]}
        className='relative mb-2 overflow-hidden'
        style={{ height: SHOWN * ROW_HEIGHT }}
      >
        {/* NOTE: the rows keep one order in the page and only move by transform, so each move is animated. */}
        {board.quotes.map((quote) => (
          <MoverRow
            key={quote.listing.symbol}
            quote={quote}
            rank={ranked.indexOf(quote)}
            share={shareOf(scoreOf(quote, ranking), best)}
          />
        ))}
      </ol>
    </Panel>
  );
}
