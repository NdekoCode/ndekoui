'use client';

import { cn } from '@/registry/ndeko/lib/utils';

import { DATES, RUNS, rateOf } from './data';
import { HINT } from './panel';

const WIDTH = 100;

const HEIGHT = 40;

const TARGET = 80;

const COLUMN =
  'focus-visible:ring-ring/40 group relative h-full flex-1 cursor-pointer rounded-md outline-none transition-colors duration-150 focus-visible:ring-2';

const DOT =
  'bg-primary ring-card absolute left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 transition-[bottom] duration-200 motion-reduce:transition-none';

function xOf(run: number) {
  const step = WIDTH / RUNS.length;
  return step * (run + 0.5);
}

function yOf(rate: number) {
  return HEIGHT - (rate / 100) * HEIGHT;
}

function pathOf(topic: string) {
  const points = RUNS.map((run) => {
    const x = xOf(run).toFixed(2);
    const y = yOf(rateOf(run, topic)).toFixed(2);
    return `${x} ${y}`;
  });
  return `M${points.join(' L')}`;
}

function columnToneOf(isOpen: boolean) {
  if (isOpen) {
    return 'bg-primary/10';
  }
  return 'hover:bg-foreground/5';
}

function dotSizeOf(isOpen: boolean) {
  if (isOpen) {
    return 'size-3';
  }
  return 'size-2';
}

export function percent(rate: number) {
  return `${rate.toFixed(0)}%`;
}

function labelOf(run: number, topic: string) {
  const rate = percent(rateOf(run, topic));
  return `Run ${run + 1}, ${DATES[run]}, ${rate} passed`;
}

type TrendProps = {
  topic: string;
  open: number;
  onOpen: (run: number) => void;
};

export function Trend({ topic, open, onOpen }: TrendProps) {
  return (
    <div className='flex flex-col gap-2'>
      <div className='relative h-44'>
        <svg
          aria-hidden='true'
          className='absolute inset-0 size-full overflow-visible'
          viewBox='0 0 100 40'
          preserveAspectRatio='none'
        >
          <line
            x1='0'
            x2='100'
            y1={yOf(TARGET)}
            y2={yOf(TARGET)}
            stroke='currentColor'
            strokeOpacity='0.25'
            vectorEffect='non-scaling-stroke'
          />
          <path
            d={pathOf(topic)}
            fill='none'
            stroke='var(--primary)'
            strokeWidth='2'
            strokeLinejoin='round'
            vectorEffect='non-scaling-stroke'
          />
        </svg>
        <div role='group' aria-label='Runs' className='absolute inset-0 flex'>
          {RUNS.map((run) => {
            const isOpen = run === open;
            const rate = rateOf(run, topic).toFixed(2);
            return (
              <button
                key={run}
                type='button'
                aria-pressed={isOpen}
                aria-label={labelOf(run, topic)}
                className={cn(COLUMN, columnToneOf(isOpen))}
                onClick={() => onOpen(run)}
              >
                <span
                  className={cn(DOT, dotSizeOf(isOpen))}
                  style={{ bottom: `${rate}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div aria-hidden='true' className={cn(HINT, 'flex text-center')}>
        {DATES.map((date) => (
          <span key={date} className='flex-1 px-1 text-pretty'>
            {date}
          </span>
        ))}
      </div>
      <p className={HINT}>
        {`The line across is the goal, ${percent(TARGET)}.`}
      </p>
    </div>
  );
}
