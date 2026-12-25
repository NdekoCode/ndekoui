'use client';

import { useId, useState } from 'react';

import { MotionNumber } from '@/components/core/motion-number';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Label } from '@/registry/ndeko/ui/label';
import { Slider } from '@/registry/ndeko/ui/slider';
import { Switch } from '@/registry/ndeko/ui/switch';

import { Callout, DetailRow, Illustrative, Panel } from './_parts/panel';
import { MONEY, usdOf } from './_parts/wallet';

const FEES = [
  0.62, 0.48, 0.44, 0.71, 1.35, 1.9, 2.4, 2.15, 1.72, 1.24, 0.96, 0.8,
];

const NOW = 9;

const CHEAPEST = FEES.indexOf(Math.min(...FEES));

const TALLEST = 2.6;

const BAR =
  'group/bar flex h-full min-w-0 flex-1 cursor-default items-end rounded-sm outline-none';

const BAR_FILL =
  'group-focus-visible/bar:ring-ring/40 w-full rounded-sm transition-[background-color] duration-150 group-focus-visible/bar:ring-[3px]';

const ACTIONS = [
  { name: 'Send a token', weight: 1 },
  { name: 'Swap', weight: 3.4 },
  { name: 'Bridge', weight: 5.1 },
];

const THUMB_LABELS = ['Fee limit'];

function hourOf(index: number) {
  const hour = String(index * 2).padStart(2, '0');
  return `${hour}:00`;
}

type Level = {
  name: string;
  variant: 'success' | 'secondary' | 'warning';
};

function levelOf(fee: number): Level {
  if (fee < 0.8) {
    return { name: 'Calm', variant: 'success' };
  }
  if (fee < 1.8) {
    return { name: 'Usual', variant: 'secondary' };
  }
  return { name: 'Busy', variant: 'warning' };
}

function heightOf(fee: number) {
  const share = (fee / TALLEST) * 100;
  return { height: `${share.toFixed(1)}%` };
}

function fillOf(isShown: boolean) {
  if (isShown) {
    return 'bg-primary';
  }
  return 'bg-foreground/15';
}

function whenWordsOf(index: number) {
  if (index === NOW) {
    return 'Right now';
  }
  return `At ${hourOf(index)}`;
}

export default function Crypto16() {
  const switchId = useId();
  const [shown, setShown] = useState(NOW);
  const [limits, setLimits] = useState<readonly number[]>([0.6]);
  const [isWatching, setIsWatching] = useState(false);
  const [limit] = limits;
  const fee = FEES[shown];
  const level = levelOf(fee);

  return (
    <Panel
      title='Network fees'
      hint='Tarnway, a simple transfer, today'
      action={<Badge variant={level.variant}>{level.name}</Badge>}
    >
      <div className='flex items-baseline justify-between gap-3'>
        <MotionNumber
          value={fee}
          format={MONEY}
          className='text-3xl font-semibold tabular-nums'
        />
        <span className='text-muted-foreground text-xs tabular-nums'>
          {whenWordsOf(shown)}
        </span>
      </div>
      <div className='flex flex-col gap-1.5'>
        <div
          role='group'
          aria-label='Fee every two hours'
          className='flex h-24 items-end gap-1'
          onMouseLeave={() => setShown(NOW)}
        >
          {FEES.map((barFee, index) => (
            <button
              key={hourOf(index)}
              type='button'
              aria-label={`${hourOf(index)}, ${usdOf(barFee)}`}
              className={BAR}
              onMouseEnter={() => setShown(index)}
              onFocus={() => setShown(index)}
              onClick={() => setShown(index)}
            >
              <span
                className={cn(BAR_FILL, fillOf(index === shown))}
                style={heightOf(barFee)}
              />
            </button>
          ))}
        </div>
        <div className='text-muted-foreground flex justify-between text-xs tabular-nums'>
          <span>00:00</span>
          <span>12:00</span>
          <span>22:00</span>
        </div>
      </div>
      <div className='flex flex-col gap-2'>
        {ACTIONS.map((action) => (
          <DetailRow key={action.name} label={action.name}>
            {usdOf(fee * action.weight)}
          </DetailRow>
        ))}
      </div>
      <Callout>
        Cheapest around {hourOf(CHEAPEST)}, near {usdOf(FEES[CHEAPEST])}.
      </Callout>
      <div className='flex flex-col gap-3'>
        <div className='flex items-center justify-between gap-3'>
          <Label htmlFor={switchId} className='leading-snug font-normal'>
            Tell me when a transfer costs under {usdOf(limit)}
          </Label>
          <Switch
            id={switchId}
            checked={isWatching}
            onCheckedChange={setIsWatching}
          />
        </div>
        <Fold open={isWatching}>
          <div className='px-2 py-1.5'>
            <Slider
              value={limits}
              min={0.3}
              max={1.2}
              step={0.1}
              thumbLabels={THUMB_LABELS}
              onValueChange={(next) => setLimits(next as readonly number[])}
            />
          </div>
        </Fold>
      </div>
      <Illustrative text='Illustrative fees' />
    </Panel>
  );
}
