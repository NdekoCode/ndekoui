'use client';

import { cn } from '@/registry/ndeko/lib/utils';

import {
  dayBarsOf,
  dayReadingOf,
  monthOf,
  stepDay,
  type DayBar,
  type LedgerProps,
} from './model';

const BAR =
  'w-full rounded-t-[3px] transition-[opacity,background-color] duration-150';

const KEY_STEPS: Record<string, number | undefined> = {
  ArrowRight: 1,
  ArrowLeft: -1,
};

function barLookOf(bar: DayBar, pointedDay: number | null) {
  if (bar.isAhead) {
    return 'bg-foreground/10';
  }
  const isOtherPointed = pointedDay !== null && pointedDay !== bar.day;
  if (isOtherPointed) {
    return 'bg-primary opacity-30';
  }
  return 'bg-primary';
}

function heightOf(bar: DayBar) {
  const shown = Math.max(bar.height, 2);
  return `${shown.toFixed(1)}%`;
}

export function DayChart({ ledger, setLedger }: LedgerProps) {
  const { pointedDay } = ledger;
  const { short, days } = monthOf(ledger);

  function pointAt(day: number | null) {
    setLedger((current) => ({ ...current, pointedDay: day }));
  }

  function walk(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEPS[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    setLedger((current) => stepDay(current, step));
  }

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <h2 className='text-sm font-medium'>Spending by day</h2>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs tabular-nums'
        >
          {dayReadingOf(ledger)}
        </p>
      </div>
      <div
        role='group'
        tabIndex={0}
        aria-label='Spending by day, arrow keys read each day'
        onKeyDown={walk}
        onPointerLeave={() => pointAt(null)}
        className='focus-visible:ring-ring/25 flex h-36 items-stretch rounded-md outline-none focus-visible:ring-[3px]'
      >
        {dayBarsOf(ledger).map((bar) => (
          <div
            key={bar.day}
            title={bar.label}
            onPointerEnter={() => pointAt(bar.day)}
            className='flex min-w-0 flex-1 flex-col justify-end px-px @lg:px-0.5'
          >
            <span
              className={cn(BAR, barLookOf(bar, pointedDay))}
              style={{ height: heightOf(bar) }}
            />
          </div>
        ))}
      </div>
      <div className='text-muted-foreground flex justify-between text-xs tabular-nums'>
        <span>{short} 1</span>
        <span>Bar heights use a square root scale</span>
        <span>
          {short} {days}
        </span>
      </div>
    </div>
  );
}
