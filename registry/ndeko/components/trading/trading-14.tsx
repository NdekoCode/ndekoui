'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { Slider } from '@/registry/ndeko/ui/slider';
import { figureOf, moneyOf } from '@/registry/ndeko/ui/sparkline';

import { ILLUSTRATIVE, Panel } from './_parts/panel';
import { SIDE_INKS, SIDE_WORDS, type Side } from './_parts/ticket';

const BAR = 'flex h-3 w-full gap-0.5 overflow-hidden rounded-full';

const SLICE =
  'h-full min-w-0 transition-[flex-grow] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const SMALLEST_TRADE = 1;

const SMALLEST_GAP = 0.01;

const SLEEVES = [
  { name: 'Large companies', color: 'var(--series-1)', value: 21_480 },
  { name: 'Small companies', color: 'var(--series-2)', value: 6_120 },
  { name: 'Government bonds', color: 'var(--series-3)', value: 9_300 },
  { name: 'Property', color: 'var(--series-4)', value: 3_840 },
  { name: 'Cash', color: 'var(--series-5)', value: 3_260 },
];

const CASH_INDEX = SLEEVES.length - 1;

const FIRST_VALUES = SLEEVES.map((sleeve) => sleeve.value);

const PLAN = [40, 15, 30, 10, 5];

type Shares = readonly number[];

function sumOf(shares: Shares) {
  let sum = 0;
  for (const share of shares) {
    sum += share;
  }
  return sum;
}

function percentOf(value: number, total: number) {
  return (value / total) * 100;
}

function filledToHundred(targets: Shares) {
  const total = sumOf(targets);
  if (total <= 0) {
    return PLAN;
  }
  const next = targets.map((target) => Math.floor(percentOf(target, total)));
  const missing = 100 - sumOf(next);
  const widest = next.indexOf(Math.max(...next));
  next[widest] += missing;
  return next;
}

function settledValuesOf(values: Shares, targets: Shares) {
  const total = sumOf(values);
  return targets.map((target) => (target / 100) * total);
}

type Trade = {
  name: string;
  side: Side;
  amount: number;
};

function sideOf(gap: number): Side {
  if (gap < 0) {
    return 'sell';
  }
  return 'buy';
}

function tradesOf(values: Shares, targets: Shares) {
  const wanted = settledValuesOf(values, targets);
  const trades: Trade[] = [];
  SLEEVES.forEach(({ name }, index) => {
    const gap = wanted[index] - values[index];
    const amount = Math.abs(gap);
    const isCash = index === CASH_INDEX;
    const isSmall = amount < SMALLEST_TRADE;
    if (isCash || isSmall) {
      return;
    }
    trades.push({ name, side: sideOf(gap), amount });
  });
  return trades;
}

function isWhole(targets: Shares) {
  const gap = sumOf(targets) - 100;
  return Math.abs(gap) < SMALLEST_GAP;
}

function totalWordsOf(targets: Shares) {
  if (isWhole(targets)) {
    return 'Targets add up to 100%';
  }
  const gap = 100 - sumOf(targets);
  const size = figureOf(Math.abs(gap), 0);
  if (gap > 0) {
    return `${size}% left to assign`;
  }
  return `${size}% too much`;
}

function totalClassOf(isReady: boolean) {
  if (isReady) {
    return 'text-success-foreground text-[13px] font-medium tabular-nums';
  }
  return 'text-warning-foreground text-[13px] font-medium tabular-nums';
}

function placeWordsOf(count: number) {
  if (count === 0) {
    return 'Nothing to trade';
  }
  if (count === 1) {
    return 'Place 1 trade';
  }
  return `Place ${count} trades`;
}

function sliceStyleOf(share: number, color: string) {
  const flexGrow = Math.max(share, SMALLEST_GAP).toFixed(2);
  return { flexGrow, flexBasis: 0, backgroundColor: color };
}

function barWordsOf(name: string, shares: Shares) {
  const total = Math.max(sumOf(shares), 1);
  const parts = SLEEVES.map((sleeve, index) => {
    const percent = percentOf(shares[index], total);
    return `${sleeve.name} ${figureOf(percent, 0)}%`;
  });
  return `${name}: ${parts.join(', ')}`;
}

type ShareBarProps = {
  name: string;
  shares: Shares;
};

function ShareBar({ name, shares }: ShareBarProps) {
  return (
    <div className='flex items-center gap-3'>
      <span className='text-muted-foreground w-12 shrink-0 text-xs'>
        {name}
      </span>
      <div role='img' aria-label={barWordsOf(name, shares)} className={BAR}>
        {SLEEVES.map((sleeve, index) => (
          <span
            key={sleeve.name}
            className={SLICE}
            style={sliceStyleOf(shares[index], sleeve.color)}
          />
        ))}
      </div>
    </div>
  );
}

export default function Trading14() {
  const [values, setValues] = useState<Shares>(FIRST_VALUES);
  const [targets, setTargets] = useState<Shares>(PLAN);
  const total = sumOf(values);
  const isReady = isWhole(targets);
  const trades = tradesOf(values, targets);
  const isBlocked = !isReady || trades.length === 0;

  const place = () => {
    setValues(settledValuesOf(values, targets));
    toast.success('Portfolio rebalanced', {
      action: {
        label: 'Undo',
        onClick: () => setValues(values),
      },
    });
  };

  return (
    <Panel
      title='Allocation'
      note={ILLUSTRATIVE}
      className='max-w-lg'
      actions={
        <span className='text-sm font-semibold tabular-nums'>
          {moneyOf(total)}
        </span>
      }
    >
      <div className='flex flex-col gap-2 px-4 pb-4'>
        <ShareBar name='Today' shares={values} />
        <ShareBar name='Target' shares={targets} />
      </div>
      <ul className='flex flex-col gap-3 px-4 pb-4'>
        {SLEEVES.map((sleeve, index) => (
          <li key={sleeve.name} className='flex flex-col gap-2'>
            <div className='flex items-center gap-2 text-[13px]'>
              <span
                aria-hidden='true'
                className='size-2 shrink-0 rounded-full'
                style={{ backgroundColor: sleeve.color }}
              />
              <span className='min-w-0 flex-1 truncate font-medium'>
                {sleeve.name}
              </span>
              <span className='text-muted-foreground tabular-nums'>
                {`${figureOf(percentOf(values[index], total), 1)}% now`}
              </span>
              <span className='w-10 text-end font-medium tabular-nums'>
                {`${targets[index]}%`}
              </span>
            </div>
            <Slider
              value={targets[index]}
              min={0}
              max={100}
              step={1}
              thumbLabels={[`Target for ${sleeve.name}, in percent`]}
              onValueChange={(next) =>
                setTargets(targets.with(index, Number(next)))
              }
            />
          </li>
        ))}
      </ul>
      <div className='flex min-h-8 items-center justify-between gap-3 px-4'>
        <p role='status' className={totalClassOf(isReady)}>
          {totalWordsOf(targets)}
        </p>
        {!isReady && (
          <Button
            variant='outline'
            size='sm'
            onClick={() => setTargets(filledToHundred(targets))}
          >
            Bring to 100%
          </Button>
        )}
      </div>
      <AnimatedSize>
        {isReady && (
          <ul className='flex flex-col gap-1.5 px-4 pt-3'>
            {trades.map((trade) => (
              <li
                key={trade.name}
                className='flex justify-between gap-3 text-[13px] tabular-nums'
              >
                <span>
                  <span className={cn('font-medium', SIDE_INKS[trade.side])}>
                    {`${SIDE_WORDS[trade.side]} `}
                  </span>
                  {trade.name}
                </span>
                <span className='font-medium'>{moneyOf(trade.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </AnimatedSize>
      <div className='p-4'>
        <Button
          size='lg'
          className='w-full'
          disabled={isBlocked}
          onClick={place}
        >
          {placeWordsOf(trades.length)}
        </Button>
      </div>
    </Panel>
  );
}
