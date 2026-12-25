'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  CandleChart,
  type LineMove,
  type PriceLine,
} from '@/registry/ndeko/ui/candle-chart';
import {
  figureOf,
  moneyOf,
  percentChangeOf,
  signedPercentOf,
} from '@/registry/ndeko/ui/sparkline';

import { candlesOf, centsOf, listingOf } from './_parts/market';
import { Panel, SIMULATED } from './_parts/panel';

const LISTING = listingOf('HLDN');

const SYMBOL = LISTING.symbol;

const ENTRY = LISTING.price;

const CANDLES = candlesOf(LISTING, '1h', 120);

const SHARES = 40;

const CLOSEST = 0.25;

const REACH = 0.2;

const THIN_RATIO = 1.5;

const FIGURE = 'flex min-w-0 flex-col gap-0.5 rounded-lg p-3 tabular-nums';

const VALUE = 'text-base leading-5 font-semibold';

const SAVED = 'Stop and target saved';

type Plan = {
  stop: number;
  target: number;
};

const FIRST_PLAN: Plan = {
  stop: centsOf(ENTRY * 0.97),
  target: centsOf(ENTRY * 1.06),
};

function isSamePlan(left: Plan, right: Plan | null) {
  return left.stop === right?.stop && left.target === right.target;
}

function clamped(value: number, lowest: number, highest: number) {
  return Math.min(Math.max(value, lowest), highest);
}

function movedPlanOf(plan: Plan, move: LineMove): Plan {
  const price = centsOf(move.price);
  if (move.id === 'stop') {
    const stop = clamped(price, ENTRY * (1 - REACH), ENTRY - CLOSEST);
    return { ...plan, stop };
  }
  const target = clamped(price, ENTRY + CLOSEST, ENTRY * (1 + REACH));
  return { ...plan, target };
}

function linesOf({ stop, target }: Plan): PriceLine[] {
  return [
    {
      id: 'target',
      label: 'Target',
      price: target,
      tone: 'up',
      isDraggable: true,
    },
    { id: 'entry', label: 'Entry', price: ENTRY, tone: 'neutral' },
    { id: 'stop', label: 'Stop', price: stop, tone: 'down', isDraggable: true },
  ];
}

function distanceWordsOf(price: number) {
  const percent = signedPercentOf(percentChangeOf(ENTRY, price));
  return `${figureOf(price, 2)}, ${percent}`;
}

function adviceOf(ratio: number) {
  if (ratio < 1) {
    return 'Risks more than it can win';
  }
  if (ratio < THIN_RATIO) {
    return 'A thin reward';
  }
  return 'Wins more than it risks';
}

function ratioClassOf(ratio: number) {
  if (ratio < THIN_RATIO) {
    return cn(FIGURE, 'bg-warning/10 text-warning-foreground');
  }
  return cn(FIGURE, 'bg-foreground/[0.04]');
}

function saveWordsOf(isSaved: boolean) {
  if (isSaved) {
    return SAVED;
  }
  return 'Save stop and target';
}

export default function Trading21() {
  const [plan, setPlan] = useState(FIRST_PLAN);
  const [saved, setSaved] = useState<Plan | null>(null);
  const loss = (ENTRY - plan.stop) * SHARES;
  const gain = (plan.target - ENTRY) * SHARES;
  const ratio = gain / loss;
  const isSaved = isSamePlan(plan, saved);

  const save = () => {
    setSaved(plan);
    toast.success(SAVED);
  };

  return (
    <Panel
      title={`Protect ${SHARES} ${SYMBOL}`}
      note={SIMULATED}
      className='max-w-3xl'
      actions={
        <Button
          variant='ghost'
          size='sm'
          disabled={isSamePlan(plan, FIRST_PLAN)}
          onClick={() => setPlan(FIRST_PLAN)}
        >
          Reset
        </Button>
      }
    >
      <div className='px-3'>
        <CandleChart
          candles={CANDLES}
          label={`${SYMBOL}, hourly candles with a stop and a target`}
          lines={linesOf(plan)}
          onLineMove={(move) => setPlan(movedPlanOf(plan, move))}
          showsVolume={false}
          showsLastPrice={false}
          defaultVisible={60}
        />
      </div>
      <div className='grid gap-2 p-3 @md:grid-cols-3'>
        <div className={cn(FIGURE, 'bg-destructive/10 text-destructive-ink')}>
          <span className='text-xs'>{`Stop ${distanceWordsOf(plan.stop)}`}</span>
          <span className={VALUE}>{`Lose ${moneyOf(loss)}`}</span>
        </div>
        <div className={cn(FIGURE, 'bg-success/10 text-success-foreground')}>
          <span className='text-xs'>
            {`Target ${distanceWordsOf(plan.target)}`}
          </span>
          <span className={VALUE}>{`Gain ${moneyOf(gain)}`}</span>
        </div>
        <div className={ratioClassOf(ratio)}>
          <span className='text-xs'>{adviceOf(ratio)}</span>
          <span className={VALUE}>{`${ratio.toFixed(1)} to 1`}</span>
        </div>
      </div>
      <div className='flex flex-wrap items-center justify-between gap-3 px-4 pb-4'>
        <p className='text-muted-foreground text-xs text-pretty'>
          Drag either line, or focus it and use the arrow keys.
        </p>
        <Button size='sm' disabled={isSaved} onClick={save}>
          {saveWordsOf(isSaved)}
        </Button>
      </div>
    </Panel>
  );
}
