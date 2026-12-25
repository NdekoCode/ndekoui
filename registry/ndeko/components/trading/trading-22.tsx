'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { Button } from '@/registry/ndeko/ui/button';
import { Slider } from '@/registry/ndeko/ui/slider';
import { figureOf, moneyOf } from '@/registry/ndeko/ui/sparkline';

import { FigureRow, ILLUSTRATIVE, Panel } from './_parts/panel';

const HOLDINGS_VALUE = 48_200;

const FIRST_LOAN = 27_500;

const REQUIRED_SHARE = 0.3;

const DEPOSIT = 2_500;

const DEEPEST_FALL = 40;

const WATCH_AT = 75;

const FALL_LABELS = ['Fall in prices, in percent'];

const TRACK =
  'bg-foreground/[0.07] relative h-2.5 w-full overflow-hidden rounded-full';

const FILL =
  'absolute inset-0 origin-left rounded-full transition-[transform,background-color] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const NOTE =
  'rounded-md px-3 py-2 text-[13px] text-pretty tabular-nums transition-colors duration-200';

type Health = 'safe' | 'watch' | 'called';

const HEALTH_WORDS: Record<Health, string> = {
  safe: 'Healthy',
  watch: 'Close to the limit',
  called: 'Margin call',
};

const HEALTH_NOTES: Record<Health, string> = {
  safe: 'bg-success/10 text-success-foreground',
  watch: 'bg-warning/10 text-warning-foreground',
  called: 'bg-destructive/10 text-destructive-ink',
};

const HEALTH_FILLS: Record<Health, string> = {
  safe: 'bg-success',
  watch: 'bg-warning',
  called: 'bg-destructive',
};

function usedOf(required: number, equity: number) {
  if (equity <= 0) {
    return 100;
  }
  return Math.min((required / equity) * 100, 100);
}

function healthOf(missing: number, used: number): Health {
  if (missing > 0) {
    return 'called';
  }
  if (used >= WATCH_AT) {
    return 'watch';
  }
  return 'safe';
}

function callFallOf(loan: number) {
  const floorValue = loan / (1 - REQUIRED_SHARE);
  const left = floorValue / HOLDINGS_VALUE;
  return Math.max((1 - left) * 100, 0);
}

function noteOf(missing: number, loan: number) {
  if (missing > 0) {
    return `Add ${moneyOf(missing)}, or positions are sold to cover it.`;
  }
  const fall = figureOf(callFallOf(loan), 1);
  return `A margin call starts if prices fall ${fall}% from today.`;
}

function fallWordsOf(fall: number) {
  if (fall === 0) {
    return "Today's prices";
  }
  return `${fall}% lower`;
}

export default function Trading22() {
  const [fall, setFall] = useState(0);
  const [loan, setLoan] = useState(FIRST_LOAN);

  const holdings = HOLDINGS_VALUE * (1 - fall / 100);
  const equity = holdings - loan;
  const required = holdings * REQUIRED_SHARE;
  const missing = Math.max(required - equity, 0);
  const used = usedOf(required, equity);
  const usedText = figureOf(used, 0);
  const usedShare = used / 100;
  const health = healthOf(missing, used);
  const word = HEALTH_WORDS[health];
  const isFirst = loan === FIRST_LOAN && fall === 0;

  const reset = () => {
    setFall(0);
    setLoan(FIRST_LOAN);
  };

  return (
    <Panel
      title='Account'
      note={ILLUSTRATIVE}
      className='max-w-sm'
      actions={
        <Button variant='ghost' size='sm' disabled={isFirst} onClick={reset}>
          Reset
        </Button>
      }
    >
      <div className='flex flex-col gap-4 px-4 pb-4'>
        <div>
          <p className='text-muted-foreground text-xs'>Your own money</p>
          <p className='text-2xl leading-8 font-semibold tabular-nums'>
            {moneyOf(equity)}
          </p>
        </div>
        <div className='flex flex-col gap-2'>
          <div className='flex items-baseline justify-between gap-3 text-[13px]'>
            <span className='font-medium'>Margin used</span>
            <span className='font-medium tabular-nums'>{`${usedText}%`}</span>
          </div>
          <div
            role='meter'
            aria-label='Margin used'
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Number(usedText)}
            aria-valuetext={`${usedText}%, ${word}`}
            className={TRACK}
          >
            <span
              className={cn(FILL, HEALTH_FILLS[health])}
              style={{ transform: `scaleX(${usedShare.toFixed(3)})` }}
            />
          </div>
          <AnimatedSize>
            <p role='status' className={cn(NOTE, HEALTH_NOTES[health])}>
              <span className='font-medium'>{`${word}. `}</span>
              {noteOf(missing, loan)}
            </p>
          </AnimatedSize>
        </div>
        <div className='flex flex-col gap-2'>
          <div className='flex justify-between text-[13px]'>
            <span className='font-medium'>If prices fall</span>
            <span className='text-muted-foreground tabular-nums'>
              {fallWordsOf(fall)}
            </span>
          </div>
          <Slider
            value={fall}
            min={0}
            max={DEEPEST_FALL}
            step={1}
            thumbLabels={FALL_LABELS}
            onValueChange={(next) => setFall(Number(next))}
          />
        </div>
        <dl className='flex flex-col'>
          <FigureRow label='Holdings'>{moneyOf(holdings)}</FigureRow>
          <FigureRow label='Borrowed'>{moneyOf(loan)}</FigureRow>
          <FigureRow label='Must keep'>{moneyOf(required)}</FigureRow>
        </dl>
        <Button
          variant='outline'
          disabled={loan === 0}
          onClick={() => setLoan(Math.max(loan - DEPOSIT, 0))}
        >
          {`Add ${moneyOf(DEPOSIT)}`}
        </Button>
      </div>
    </Panel>
  );
}
