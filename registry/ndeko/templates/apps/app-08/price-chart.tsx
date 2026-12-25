'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import type { Cell } from './geometry';
import { moveLookOf } from './looks';
import {
  candleReadingOf,
  changeInterval,
  chartOf,
  quoteOf,
  stepPointed,
  type DeskProps,
  type Interval,
} from './model';

const WICK = 'absolute left-1/2 w-px -translate-x-1/2';

const BODY = 'absolute inset-x-[15%] rounded-[1px]';

const VOLUME = 'absolute inset-x-[15%] bottom-0 rounded-t-[1px] opacity-35';

const INTERVALS: Segment<Interval>[] = [
  { value: '1m', label: '1m' },
  { value: '3m', label: '3m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
];

function inkOf(isUp: boolean) {
  if (isUp) {
    return 'bg-success';
  }
  return 'bg-destructive';
}

function stepOf(key: string) {
  if (key === 'ArrowRight') {
    return 1;
  }
  if (key === 'ArrowLeft') {
    return -1;
  }
  return 0;
}

type ColumnProps = {
  cell: Cell;
  isPointed: boolean;
  onPoint: () => void;
};

function Column({ cell, isPointed, onPoint }: ColumnProps) {
  const ink = inkOf(cell.isUp);

  return (
    <div
      onPointerEnter={onPoint}
      className={cn(
        'relative min-w-0 flex-1',
        isPointed && 'bg-foreground/[0.07]'
      )}
    >
      <div className='absolute inset-x-0 top-0 h-[80%]'>
        <span className={cn(WICK, ink)} style={cell.wick} />
        <span className={cn(BODY, ink)} style={cell.body} />
      </div>
      <div className='absolute inset-x-0 bottom-0 h-[16%]'>
        <span className={cn(VOLUME, ink)} style={{ height: cell.volume }} />
      </div>
    </div>
  );
}

export function PriceChart({ desk, act }: DeskProps) {
  const quote = quoteOf(desk, desk.open);
  const { cells, marks, times, last, entry } = chartOf(desk);

  function pointAt(pointed: number | null) {
    act((current) => ({ ...current, pointed }));
  }

  function walk(event: React.KeyboardEvent) {
    const step = stepOf(event.key);
    if (step === 0) {
      return;
    }
    event.preventDefault();
    act((current) => stepPointed(current, step));
  }

  return (
    <>
      <div className='flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3 pt-3'>
        <div className='flex min-w-0 items-baseline gap-2'>
          <h2 className='text-lg font-semibold'>{quote.symbol}</h2>
          <span className='text-lg tabular-nums'>{quote.price}</span>
          <span className={cn('text-[13px]', moveLookOf(quote.isUp))}>
            {quote.change}
          </span>
          <span className='text-muted-foreground hidden truncate text-xs @2xl:inline'>
            {quote.name}, {quote.sector}
          </span>
        </div>
        <Segments
          label='Candle length'
          value={desk.interval}
          segments={INTERVALS}
          onValueChange={(interval) =>
            act((current) => changeInterval(current, interval))
          }
        />
      </div>
      <p className='text-muted-foreground shrink-0 px-3 py-2 text-xs whitespace-pre-wrap tabular-nums'>
        {candleReadingOf(desk)}
      </p>
      <div className='flex min-h-56 flex-1 px-3'>
        <div
          role='group'
          tabIndex={0}
          aria-label={`Candles of ${quote.symbol}, arrow keys read each one`}
          onKeyDown={walk}
          onPointerLeave={() => pointAt(null)}
          className='focus-visible:ring-ring/25 relative flex min-w-0 flex-1 rounded-md outline-none focus-visible:ring-[3px]'
        >
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-x-0 top-0 h-[80%]'
          >
            {marks.map(({ top }) => (
              <span
                key={top}
                className='bg-foreground/[0.06] absolute inset-x-0 h-px'
                style={{ top }}
              />
            ))}
            {entry && (
              <span
                className='border-primary absolute inset-x-0 z-10 border-t border-dashed'
                style={{ top: entry.top }}
              >
                <span className='bg-card text-primary-ink absolute start-0 bottom-0.5 rounded-sm px-1 text-xs tabular-nums'>
                  Your average {entry.label}
                </span>
              </span>
            )}
          </div>
          {cells.map((cell) => (
            <Column
              key={cell.index}
              cell={cell}
              isPointed={cell.index === desk.pointed}
              onPoint={() => pointAt(cell.index)}
            />
          ))}
        </div>
        <div
          aria-hidden='true'
          className='relative w-14 shrink-0 text-xs tabular-nums'
        >
          <div className='absolute inset-x-0 top-0 h-[80%]'>
            {marks.map(({ top, label }) => (
              <span
                key={top}
                className='text-muted-foreground absolute end-0 -translate-y-1/2'
                style={{ top }}
              >
                {label}
              </span>
            ))}
            <span
              className='bg-foreground text-background absolute end-0 -translate-y-1/2 rounded-sm px-1 py-0.5'
              style={{ top: last.top }}
            >
              {last.label}
            </span>
          </div>
        </div>
      </div>
      <div
        aria-hidden='true'
        className='text-muted-foreground flex shrink-0 justify-between py-2 ps-3 pe-17 text-xs tabular-nums'
      >
        {times.map((time) => (
          <span key={time}>{time}</span>
        ))}
      </div>
    </>
  );
}
