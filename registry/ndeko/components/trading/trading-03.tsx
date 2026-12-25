'use client';

import { useState } from 'react';

import { PauseIcon, PlayIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { OrderBook, type BookLevel } from '@/registry/ndeko/ui/order-book';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { figureOf } from '@/registry/ndeko/ui/sparkline';

import { priceOf, useLiveBoard } from './_parts/live';
import { bookOf, centsOf, type Book } from './_parts/market';
import { Panel, SIMULATED } from './_parts/panel';

const SYMBOL = 'HLDN';

const DEPTH = 40;

const ROWS = 8;

const ROUNDING_SLACK = 0.0001;

const PRESSURE_FILL =
  'bg-success absolute inset-0 origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

type Group = '0.02' | '0.10' | '0.25';

const GROUP_SEGMENTS: readonly Segment<Group>[] = [
  { value: '0.02', label: '0.02' },
  { value: '0.10', label: '0.10' },
  { value: '0.25', label: '0.25' },
];

const NO_PRICES: readonly number[] = [];

function bucketOf(price: number, group: number, isBid: boolean) {
  const place = price / group;
  if (isBid) {
    const lower = Math.floor(place + ROUNDING_SLACK);
    return centsOf(lower * group);
  }
  const upper = Math.ceil(place - ROUNDING_SLACK);
  return centsOf(upper * group);
}

function groupedLevelsOf(
  levels: readonly BookLevel[],
  group: number,
  isBid: boolean
) {
  const grouped: BookLevel[] = [];
  for (const { price, size } of levels) {
    const bucket = bucketOf(price, group, isBid);
    const last = grouped.at(-1);
    if (last?.price === bucket) {
      last.size += size;
      continue;
    }
    grouped.push({ price: bucket, size });
  }
  return grouped;
}

function groupedBookOf(price: number, beat: number, group: number): Book {
  const seed = Math.floor(beat / 2) + 9;
  const book = bookOf(price, seed, DEPTH);
  return {
    bids: groupedLevelsOf(book.bids, group, true),
    asks: groupedLevelsOf(book.asks, group, false),
  };
}

function sizeOf(levels: readonly BookLevel[]) {
  let size = 0;
  for (const level of levels.slice(0, ROWS)) {
    size += level.size;
  }
  return size;
}

function bidShareOf(book: Book) {
  const bids = sizeOf(book.bids);
  const asks = sizeOf(book.asks);
  return bids / (bids + asks);
}

function toggled(prices: readonly number[], price: number) {
  if (prices.includes(price)) {
    return prices.filter((kept) => kept !== price);
  }
  return [...prices, price];
}

function pauseLabelOf(isRunning: boolean) {
  if (isRunning) {
    return 'Hold the book still';
  }
  return 'Follow the book again';
}

export default function Trading03() {
  const [isRunning, setIsRunning] = useState(true);
  const [group, setGroup] = useState<Group>('0.02');
  const [ownPrices, setOwnPrices] = useState(NO_PRICES);
  const board = useLiveBoard(isRunning);

  const book = groupedBookOf(priceOf(board, SYMBOL), board.beat, Number(group));
  const share = bidShareOf(book);
  const bidPercent = Math.round(share * 100);
  const askPercent = 100 - bidPercent;

  const togglePrice = (price: number) => {
    setOwnPrices(toggled(ownPrices, price));
  };

  return (
    <Panel
      title={`${SYMBOL} order book`}
      note={SIMULATED}
      className='max-w-sm'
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
      <div className='flex items-center justify-between gap-3 px-4 pb-3'>
        <span className='text-muted-foreground text-xs'>Group prices by</span>
        <Segments
          value={group}
          segments={GROUP_SEGMENTS}
          label='Group prices by'
          onValueChange={setGroup}
        />
      </div>
      <OrderBook
        bids={book.bids}
        asks={book.asks}
        rows={ROWS}
        ownPrices={ownPrices}
        label={`Order book of ${SYMBOL}`}
        onPick={togglePrice}
        className='px-1'
      />
      <div className='flex flex-col gap-1.5 px-4 pt-3 pb-3 text-xs tabular-nums'>
        <div className='flex justify-between'>
          <span className='text-success-foreground'>{`${bidPercent}% bids`}</span>
          <span className='text-destructive-ink'>{`${askPercent}% asks`}</span>
        </div>
        <span
          aria-hidden='true'
          className='bg-destructive relative h-1 w-full overflow-hidden rounded-full'
        >
          <span
            className={PRESSURE_FILL}
            style={{ transform: `scaleX(${share.toFixed(3)})` }}
          />
        </span>
      </div>
      <AnimatedSize>
        {ownPrices.length === 0 ? (
          <p className='text-muted-foreground px-4 pb-4 text-xs'>
            Press a price to mark a resting order there.
          </p>
        ) : (
          <div className='flex flex-wrap items-center gap-1.5 px-4 pb-4'>
            {ownPrices.map((price) => (
              <Button
                key={price}
                variant='secondary'
                size='sm'
                className='tabular-nums'
                aria-label={`Remove the mark at ${figureOf(price, 2)}`}
                onClick={() => togglePrice(price)}
              >
                {figureOf(price, 2)}
                <XIcon className='size-3' />
              </Button>
            ))}
          </div>
        )}
      </AnimatedSize>
    </Panel>
  );
}
