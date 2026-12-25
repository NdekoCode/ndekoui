'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import type { BookLevel } from '@/registry/ndeko/ui/order-book';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  compactOf,
  figureOf,
  percentChangeOf,
} from '@/registry/ndeko/ui/sparkline';

import { bookOf, listingOf } from './_parts/market';
import { Panel, SIMULATED } from './_parts/panel';
import { leftShareOf, PLOT_WIDTH, PlotDot, ReadPlot } from './_parts/plot';

const LISTING = listingOf('NVRA');

const DEPTH = 40;

const BOOK = bookOf(LISTING.price, LISTING.seed, DEPTH);

const HEIGHT = 220;

const HEADROOM = 1.12;

const SIDE_LINE = 'fill-none stroke-[1.5] [stroke-linejoin:round]';

const RESTING_READING = 'Point at the curve, or use the arrow keys';

const RESTING_SLIPPAGE =
  'It adds up the shares waiting between the middle and that price.';

type Reach = '10' | '20' | '40';

const REACH_SEGMENTS: readonly Segment<Reach>[] = [
  { value: '10', label: 'Near' },
  { value: '20', label: 'Wider' },
  { value: '40', label: 'Whole book' },
];

type DepthPoint = {
  price: number;
  total: number;
  paid: number;
  isBid: boolean;
};

function summedPointsOf(levels: readonly BookLevel[], isBid: boolean) {
  const points: DepthPoint[] = [];
  let total = 0;
  let paid = 0;
  for (const { price, size } of levels) {
    total += size;
    paid += size * price;
    points.push({ price, total, paid, isBid });
  }
  return points;
}

function pointsOf(reach: number) {
  const bids = summedPointsOf(BOOK.bids.slice(0, reach), true);
  const asks = summedPointsOf(BOOK.asks.slice(0, reach), false);
  return [...bids.reverse(), ...asks];
}

function highestOf(points: readonly DepthPoint[]) {
  const totals = points.map((point) => point.total);
  return Math.max(...totals) * HEADROOM;
}

function topOf(point: DepthPoint, highest: number) {
  const share = point.total / highest;
  return HEIGHT - share * HEIGHT;
}

function xOf(index: number, count: number) {
  const x = leftShareOf(index, count) * PLOT_WIDTH;
  return x.toFixed(1);
}

function sidePathOf(points: readonly DepthPoint[], isBid: boolean) {
  const highest = highestOf(points);
  let path = '';
  points.forEach((point, index) => {
    if (point.isBid !== isBid) {
      return;
    }
    const x = xOf(index, points.length);
    const y = topOf(point, highest).toFixed(1);
    if (path === '') {
      path = `M${x} ${y}`;
      return;
    }
    path += `H${x}V${y}`;
  });
  return path;
}

function areaPathOf(points: readonly DepthPoint[], isBid: boolean) {
  const line = sidePathOf(points, isBid);
  const start = points.findIndex((point) => point.isBid === isBid);
  const startX = xOf(start, points.length);
  return `${line}V${HEIGHT}H${startX}Z`;
}

function colorOf(point: DepthPoint) {
  if (point.isBid) {
    return 'var(--success)';
  }
  return 'var(--destructive)';
}

function readingOf(point: DepthPoint) {
  const shares = figureOf(point.total, 0);
  const price = figureOf(point.price, 2);
  if (point.isBid) {
    return `${shares} shares wanted at ${price} or higher`;
  }
  return `${shares} shares offered at ${price} or lower`;
}

function slippageOf(point: DepthPoint) {
  const average = point.paid / point.total;
  const slip = Math.abs(percentChangeOf(LISTING.price, average));
  const averageText = figureOf(average, 2);
  const slipText = figureOf(slip, 2);
  return `Taking them all fills near ${averageText}, ${slipText}% from the middle`;
}

export default function Trading09() {
  const [reach, setReach] = useState<Reach>('20');
  const [active, setActive] = useState<number | null>(null);

  const points = pointsOf(Number(reach));
  const count = points.length;
  const first = points[0];
  const last = points[count - 1];

  let reading = '';
  let slippage = RESTING_SLIPPAGE;
  if (active !== null) {
    reading = readingOf(points[active]);
    slippage = slippageOf(points[active]);
  }

  const changeReach = (next: Reach) => {
    setActive(null);
    setReach(next);
  };

  return (
    <Panel
      title={`${LISTING.symbol} market depth`}
      note={SIMULATED}
      className='max-w-xl'
      actions={
        <Segments
          value={reach}
          segments={REACH_SEGMENTS}
          label='Part of the book shown'
          onValueChange={changeReach}
        />
      }
    >
      <div className='flex min-h-14 flex-col gap-0.5 px-4 pb-2'>
        <p className='text-[13px] font-medium tabular-nums'>
          {reading || RESTING_READING}
        </p>
        <p className='text-muted-foreground text-xs text-pretty tabular-nums'>
          {slippage}
        </p>
      </div>
      <div className='px-4'>
        <ReadPlot
          label={`Market depth of ${LISTING.symbol}. Use the arrow keys to read each price.`}
          count={count}
          height={HEIGHT}
          active={active}
          onActive={setActive}
        >
          <svg
            aria-hidden='true'
            viewBox={`0 0 ${PLOT_WIDTH} ${HEIGHT}`}
            preserveAspectRatio='none'
            className='absolute inset-0 size-full'
          >
            <path d={areaPathOf(points, true)} className='fill-success/12' />
            <path
              d={areaPathOf(points, false)}
              className='fill-destructive/10'
            />
            <path
              d={sidePathOf(points, true)}
              vectorEffect='non-scaling-stroke'
              className={cn(SIDE_LINE, 'stroke-success')}
            />
            <path
              d={sidePathOf(points, false)}
              vectorEffect='non-scaling-stroke'
              className={cn(SIDE_LINE, 'stroke-destructive')}
            />
          </svg>
          {active !== null && (
            <PlotDot
              leftShare={leftShareOf(active, count)}
              top={topOf(points[active], highestOf(points))}
              color={colorOf(points[active])}
            />
          )}
        </ReadPlot>
      </div>
      <div className='text-muted-foreground flex justify-between px-4 pt-2 pb-4 text-xs tabular-nums'>
        <span>{figureOf(first.price, 2)}</span>
        <span className='text-foreground font-medium'>
          {figureOf(LISTING.price, 2)}
        </span>
        <span>{figureOf(last.price, 2)}</span>
      </div>
      <div className='text-muted-foreground flex justify-between px-4 pb-4 text-xs tabular-nums'>
        <span>{`Bids ${compactOf(first.total)}`}</span>
        <span>{`Asks ${compactOf(last.total)}`}</span>
      </div>
      <LiveRegion message={reading} />
    </Panel>
  );
}
