'use client';

import { useState } from 'react';

import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments } from '@/registry/ndeko/ui/segments';
import { signedPercentOf, TrendText } from '@/registry/ndeko/ui/sparkline';

import { dateLabelOf, noiseFrom, noiseStartOf } from './market';
import { ILLUSTRATIVE, Panel } from './panel';
import {
  boundsOf,
  leftShareOf,
  linePathOf,
  PLOT_WIDTH,
  PlotDot,
  ReadPlot,
  topOf,
} from './plot';

const HEIGHT = 220;

const PORTFOLIO_COLOR = 'var(--series-1)';

const INDEX_COLOR = 'var(--series-2)';

const LINE =
  'fill-none stroke-2 [stroke-linecap:round] [stroke-linejoin:round]';

type Range = '1M' | '3M' | '1Y';

const RANGE_SEGMENTS: { value: Range; label: string }[] = [
  { value: '1M', label: '1M' },
  { value: '3M', label: '3M' },
  { value: '1Y', label: '1Y' },
];

const RANGES: Record<Range, { points: number; daysPerPoint: number }> = {
  '1M': { points: 31, daysPerPoint: 1 },
  '3M': { points: 46, daysPerPoint: 2 },
  '1Y': { points: 53, daysPerPoint: 7 },
};

function dateAt(range: Range, index: number) {
  const { points, daysPerPoint } = RANGES[range];
  const stepsBack = points - 1 - index;
  return dateLabelOf(stepsBack * daysPerPoint);
}

function returnsOf(range: Range) {
  const { points, daysPerPoint } = RANGES[range];
  const wildness = Math.sqrt(daysPerPoint);
  const noise = noiseFrom(noiseStartOf(90 + points));
  const portfolio = [0];
  const index = [0];
  let own = 0;
  let market = 0;
  for (let point = 1; point < points; point += 1) {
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
  const size = Math.abs(gap).toFixed(2);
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

export function Performance() {
  const [range, setRange] = useState<Range>('3M');
  const [active, setActive] = useState<number | null>(null);

  const { portfolio, index } = returnsOf(range);
  const count = portfolio.length;
  const lastIndex = count - 1;
  const bounds = boundsOf([...portfolio, ...index]);
  const readIndex = active ?? lastIndex;
  const isReading = active !== null;
  const own = portfolio[readIndex];
  const market = index[readIndex];
  const zeroTop = topOf(bounds, 0, HEIGHT);
  const leftShare = leftShareOf(readIndex, count);
  const date = dateAt(range, readIndex);
  let dateWords = `Since ${dateAt(range, 0)}`;
  let spoken = '';
  if (isReading) {
    const ownText = signedPercentOf(own);
    const marketText = signedPercentOf(market);
    dateWords = date;
    spoken = `${date}: portfolio ${ownText}, index ${marketText}`;
  }

  function changeRange(next: Range) {
    setActive(null);
    setRange(next);
  }

  return (
    <Panel
      title='Performance'
      note={ILLUSTRATIVE}
      className='h-full'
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
          count={count}
          height={HEIGHT}
          active={active}
          onActive={setActive}
        >
          <span
            aria-hidden='true'
            className='border-border absolute inset-x-0 border-t border-dashed'
            style={{ top: `${zeroTop.toFixed(1)}px` }}
          />
          <svg
            aria-hidden='true'
            viewBox={`0 0 ${PLOT_WIDTH} ${HEIGHT}`}
            preserveAspectRatio='none'
            className='absolute inset-0 size-full'
          >
            <path
              d={linePathOf(index, bounds, HEIGHT)}
              vectorEffect='non-scaling-stroke'
              className={LINE}
              style={{ stroke: INDEX_COLOR }}
            />
            <path
              d={linePathOf(portfolio, bounds, HEIGHT)}
              vectorEffect='non-scaling-stroke'
              className={LINE}
              style={{ stroke: PORTFOLIO_COLOR }}
            />
          </svg>
          {isReading && (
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
        <span>{dateAt(range, 0)}</span>
        <span>{dateAt(range, lastIndex)}</span>
      </div>
      <LiveRegion message={spoken} />
    </Panel>
  );
}
