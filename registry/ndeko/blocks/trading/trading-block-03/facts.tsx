'use client';

import { compactOf, figureOf, moneyOf } from '@/registry/ndeko/ui/sparkline';

import type { Quote } from './live';
import { candlesOf, type Interval, type Listing } from './market';
import { FigureRow, ILLUSTRATIVE, Panel, SIMULATED } from './panel';

const RAIL = 'bg-foreground/[0.08] relative h-1.5 w-full rounded-full';

const MARK =
  'bg-foreground ring-card absolute top-1/2 left-0 size-3 -translate-1/2 rounded-full ring-2 transition-[left] duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

const ABOUT: Record<string, string> = {
  HLDN: 'Makes rail wagons and the brakes that stop them.',
  KAIO: 'Builds cranes and carts that work a port without a driver.',
  LMRA: 'Grinds lenses for hospital scanners and film cameras.',
  ORTL: 'Runs small satellites that carry calls for ships and farms.',
  NVRA: 'Owns wind farms and the lines that bring their power to town.',
  FRNW: 'Makes bread, soup and ready meals for grocers.',
  SLTA: 'Sells home tests and the service that reads them.',
  QLLN: 'Turns old boxes into new paper at four mills.',
  TDWL: 'Moves containers along the coast on short routes.',
  BRKN: 'Builds and repairs small wooden houses.',
};

type Extent = {
  low: number;
  high: number;
};

function extentOf(listing: Listing, interval: Interval, count: number): Extent {
  const candles = candlesOf(listing, interval, count);
  const lows = candles.map((candle) => candle.low);
  const highs = candles.map((candle) => candle.high);
  return {
    low: Math.min(listing.price, ...lows),
    high: Math.max(listing.price, ...highs),
  };
}

function worthOf(listing: Listing, price: number) {
  const shares = listing.volume * 42;
  const worth = compactOf(shares * price);
  return `$${worth}`;
}

function earningsOf(listing: Listing) {
  const ratio = 14 + (listing.seed % 17);
  return listing.previous / ratio;
}

type RangeBarProps = {
  label: string;
  extent: Extent;
  price: number;
};

function RangeBar({ label, extent, price }: RangeBarProps) {
  const low = Math.min(extent.low, price);
  const high = Math.max(extent.high, price);
  const span = Math.max(high - low, 0.01);
  const left = ((price - low) / span) * 100;
  const lowText = figureOf(low, 2);
  const highText = figureOf(high, 2);

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex justify-between text-xs tabular-nums'>
        <span className='text-muted-foreground'>{lowText}</span>
        <span className='font-medium'>{label}</span>
        <span className='text-muted-foreground'>{highText}</span>
      </div>
      <div
        role='img'
        aria-label={`From ${lowText} to ${highText}, now ${figureOf(price, 2)}`}
        className={RAIL}
      >
        <span className={MARK} style={{ left: `${left.toFixed(2)}%` }} />
      </div>
    </div>
  );
}

type FactsProps = {
  quote: Quote;
};

export function Facts({ quote }: FactsProps) {
  const { listing, price } = quote;
  const day = extentOf(listing, '5m', 78);
  const year = extentOf(listing, '1W', 52);

  return (
    <Panel title='Key figures' note={SIMULATED}>
      <div className='grid gap-x-8 gap-y-4 px-4 pb-4 @xl:grid-cols-2'>
        <RangeBar label='Today' extent={day} price={price} />
        <RangeBar label='52 weeks' extent={year} price={price} />
        <dl className='flex flex-col'>
          <FigureRow label='Previous close'>
            {figureOf(listing.previous, 2)}
          </FigureRow>
          <FigureRow label='Volume'>{compactOf(listing.volume)}</FigureRow>
        </dl>
        <dl className='flex flex-col'>
          <FigureRow label='Company worth'>{worthOf(listing, price)}</FigureRow>
          <FigureRow label='Earned per share'>
            {moneyOf(earningsOf(listing))}
          </FigureRow>
        </dl>
      </div>
    </Panel>
  );
}

type AboutProps = {
  listing: Listing;
};

export function About({ listing }: AboutProps) {
  return (
    <Panel title={`About ${listing.name}`} note={ILLUSTRATIVE}>
      <p className='text-muted-foreground px-4 pb-4 text-[13px] leading-5 text-pretty'>
        {ABOUT[listing.symbol]}
      </p>
    </Panel>
  );
}
