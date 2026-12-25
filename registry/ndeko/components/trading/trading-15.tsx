'use client';

import { useState } from 'react';

import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  figureOf,
  signedPercentOf,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';

import { dateLabelOf, Noise } from './_parts/market';
import { ILLUSTRATIVE, Panel } from './_parts/panel';
import {
  boundsOf,
  leftShareOf,
  lineOf,
  PLOT_WIDTH,
  PlotDot,
  ReadPlot,
  topOf,
} from './_parts/plot';

const HEIGHT = 220;

const PORTFOLIO_COLOR = 'var(--series-1)';

const INDEX_COLOR = 'var(--series-2)';

const LINE =
  'fill-none stroke-2 [stroke-linecap:round] [stroke-linejoin:round]';

type Range = '1M' | '3M' | '1Y';

const RANGE_SEGMENTS: readonly Segment<Range>[] = [
  { value: '1M', label: '1M' },
  { value: '3M', label: '3M' },
  { value: '1Y', label: '1Y' },
];

type Span = {
  points: number;
  daysPerPoint: number;
};

const SPANS: Record<Range, Span> = {
  '1M': { points: 31, daysPerPoint: 1 },
  '3M': { points: 46, daysPerPoint: 2 },
  '1Y': { points: 53, daysPerPoint: 7 },
};

function dateAt({ points, daysPerPoint }: Span, index: number) {
  const stepsBack = points - 1 - index;
  return dateLabelOf(stepsBack * daysPerPoint);
}

function returnsOf({ points, daysPerPoint }: Span) {
  const wildness = Math.sqrt(daysPerPoint);
  const noise = Noise.fromSeed(90 + points);
  const portfolio = [0];
  const index = [0];
  let own = 0;
  let market = 0;
  while (portfolio.length < points) {
    const shared = noise.swing() * 0.7 * wildness;
    const extra = noise.swing() * 0.5 * wildness;
    market += shared + 0.05 * wildness;
    own += shared * 1.1 + extra + 0.08 * wildness;
    portfolio.push(own);
    index.push(market);
  }
  return { portfolio, index };
}

function gapWordsOf(gap: number) {
  const size = figureOf(Math.abs(gap), 2);
  if (gap >= 0) {
    return `${size} points ahead of the index`;
  }
  return `${size} points behind the index`;
}

type LegendFigureProps = {
  name: string;
  color: string;
  value: number;
};

function LegendFigure({ name, color, value }: LegendFigureProps) {
  return (
    <div className='flex flex-col gap-0.5 tabular-nums'>
      <span className='text-muted-foreground flex items-center gap-1.5 text-xs'>
        <span
          aria-hidden='true'
          className='size-2 rounded-full'
          style={{ backgroundColor: color }}
        />
        {name}
      </span>
      <TrendText value={value} className='text-base font-semibold' />
    </div>
  );
}

export default function Trading15() {
  const [range, setRange] = useState<Range>('3M');
  const [active, setActive] = useState<number | null>(null);

  const span = SPANS[range];
  const { portfolio, index } = returnsOf(span);
  const bounds = boundsOf([...portfolio, ...index]);
  const lastIndex = span.points - 1;
  const readIndex = active ?? lastIndex;
  const own = portfolio[readIndex];
  const market = index[readIndex];
  const leftShare = leftShareOf(readIndex, span.points);
  const zeroTop = topOf(bounds, 0, HEIGHT);

  let dateWords = `Since ${dateAt(span, 0)}`;
  let spoken = '';
  if (active !== null) {
    dateWords = dateAt(span, active);
    spoken = `${dateWords}: portfolio ${signedPercentOf(own)}, index ${signedPercentOf(market)}`;
  }

  const changeRange = (next: Range) => {
    setActive(null);
    setRange(next);
  };

  return (
    <Panel
      title='Performance'
      note={ILLUSTRATIVE}
      className='max-w-2xl'
      actions={
        <Segments
          value={range}
          segments={RANGE_SEGMENTS}
          label='Period'
          onValueChange={changeRange}
        />
      }
    >
      <div className='flex flex-wrap items-end gap-x-6 gap-y-3 px-4 pb-3'>
        <LegendFigure
          name='Your portfolio'
          color={PORTFOLIO_COLOR}
          value={own}
        />
        <LegendFigure
          name='Halden 100 index'
          color={INDEX_COLOR}
          value={market}
        />
        <p className='text-muted-foreground ms-auto text-end text-xs tabular-nums'>
          <span className='text-foreground block font-medium'>
            {gapWordsOf(own - market)}
          </span>
          {dateWords}
        </p>
      </div>
      <div className='px-4'>
        <ReadPlot
          label='Portfolio against the index. Use the arrow keys to read each date.'
          count={span.points}
          height={HEIGHT}
          active={active}
          onActive={setActive}
        >
          <span
            aria-hidden='true'
            className='border-border absolute inset-x-0 border-t border-dashed'
            style={{ top: zeroTop }}
          />
          <svg
            aria-hidden='true'
            viewBox={`0 0 ${PLOT_WIDTH} ${HEIGHT}`}
            preserveAspectRatio='none'
            className='absolute inset-0 size-full'
          >
            <path
              d={lineOf(index, bounds, HEIGHT)}
              vectorEffect='non-scaling-stroke'
              className={LINE}
              style={{ stroke: INDEX_COLOR }}
            />
            <path
              d={lineOf(portfolio, bounds, HEIGHT)}
              vectorEffect='non-scaling-stroke'
              className={LINE}
              style={{ stroke: PORTFOLIO_COLOR }}
            />
          </svg>
          {active !== null && (
            <>
              <PlotDot
                leftShare={leftShare}
                top={topOf(bounds, market, HEIGHT)}
                color={INDEX_COLOR}
              />
              <PlotDot
                leftShare={leftShare}
                top={topOf(bounds, own, HEIGHT)}
                color={PORTFOLIO_COLOR}
              />
            </>
          )}
        </ReadPlot>
      </div>
      <div className='text-muted-foreground flex justify-between px-4 pt-2 pb-4 text-xs tabular-nums'>
        <span>{dateAt(span, 0)}</span>
        <span>{dateAt(span, lastIndex)}</span>
      </div>
      <LiveRegion message={spoken} />
    </Panel>
  );
}
