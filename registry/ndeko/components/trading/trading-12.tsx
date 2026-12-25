'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import { BellIcon, TrashIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { Slider } from '@/registry/ndeko/ui/slider';
import {
  figureOf,
  percentChangeOf,
  signedPercentOf,
} from '@/registry/ndeko/ui/sparkline';
import { Switch } from '@/registry/ndeko/ui/switch';

import { priceOf, useLiveBoard } from './_parts/live';
import { centsOf, listingOf } from './_parts/market';
import { Panel, SIMULATED } from './_parts/panel';
import { priceFrom } from './_parts/ticket';

const LISTING = listingOf('ORTL');

const SYMBOL = LISTING.symbol;

const REACH = 15;

const ALERT_ROW =
  'flex min-h-12 items-center gap-3 rounded-md px-2 transition-[opacity,background-color] duration-200 starting:opacity-0';

const SLIDER_LABELS = ['Distance from the last price, in percent'];

type Direction = 'above' | 'below';

const DIRECTION_VERBS: Record<Direction, string> = {
  above: 'Rises to',
  below: 'Falls to',
};

const DIRECTION_SEGMENTS: readonly Segment<Direction>[] = [
  { value: 'above', label: DIRECTION_VERBS.above },
  { value: 'below', label: DIRECTION_VERBS.below },
];

const FIRST_PERCENTS: Record<Direction, number> = {
  above: 5,
  below: -5,
};

type PriceAlert = {
  id: number;
  direction: Direction;
  price: number;
  isOn: boolean;
};

const FIRST_ALERTS: readonly PriceAlert[] = [
  { id: 1, direction: 'above', price: 80, isOn: true },
  { id: 2, direction: 'below', price: 68.5, isOn: false },
];

function targetTextOf(last: number, percent: number) {
  const target = last * (1 + percent / 100);
  return centsOf(target).toFixed(2);
}

function directionOf(percent: number): Direction {
  if (percent < 0) {
    return 'below';
  }
  return 'above';
}

function problemOf(
  price: number | null,
  direction: Direction,
  last: number,
  alerts: readonly PriceAlert[]
) {
  if (price === null) {
    return 'Enter a price above zero';
  }
  const lastText = figureOf(last, 2);
  const isTooLow = direction === 'above' && price <= last;
  if (isTooLow) {
    return `Choose a price above ${lastText}`;
  }
  const isTooHigh = direction === 'below' && price >= last;
  if (isTooHigh) {
    return `Choose a price below ${lastText}`;
  }
  const sameWay = alerts.filter((alert) => alert.direction === direction);
  const isKnown = sameWay.some((alert) => alert.price === price);
  if (isKnown) {
    return 'You already watch this price';
  }
  return null;
}

function nextIdOf(alerts: readonly PriceAlert[]) {
  const ids = alerts.map((alert) => alert.id);
  return Math.max(0, ...ids) + 1;
}

function alertWordsOf(alert: PriceAlert) {
  return `${DIRECTION_VERBS[alert.direction]} ${figureOf(alert.price, 2)}`;
}

function distanceWordsOf(price: number, last: number) {
  const percent = percentChangeOf(last, price);
  return `${signedPercentOf(percent)} from the last price`;
}

export default function Trading12() {
  const [direction, setDirection] = useState<Direction>('above');
  const [priceText, setPriceText] = useState(() =>
    targetTextOf(LISTING.price, FIRST_PERCENTS.above)
  );
  const [alerts, setAlerts] = useState(FIRST_ALERTS);
  const board = useLiveBoard();

  const last = priceOf(board, SYMBOL);
  const price = priceFrom(priceText);
  const problem = problemOf(price, direction, last, alerts);
  const shownPrice = price ?? last;
  const percent = percentChangeOf(last, shownPrice);
  const sliderValue = Math.min(Math.max(percent, -REACH), REACH);

  const changeDirection = (next: Direction) => {
    setDirection(next);
    setPriceText(targetTextOf(last, FIRST_PERCENTS[next]));
  };

  const slide = (next: number) => {
    setDirection(directionOf(next));
    setPriceText(targetTextOf(last, next));
  };

  const create = (event: FormEvent) => {
    event.preventDefault();
    const isReady = price !== null && problem === null;
    if (!isReady) {
      return;
    }
    const alert = { id: nextIdOf(alerts), direction, price, isOn: true };
    setAlerts([alert, ...alerts]);
    toast.success(`${SYMBOL}: ${alertWordsOf(alert)}`);
  };

  const turn = (id: number, isOn: boolean) => {
    const changed = alerts.map((alert) => {
      if (alert.id === id) {
        return { ...alert, isOn };
      }
      return alert;
    });
    setAlerts(changed);
  };

  const remove = (id: number) => {
    setAlerts(alerts.filter((alert) => alert.id !== id));
  };

  return (
    <Panel title='Price alert' note={SIMULATED} className='max-w-sm'>
      <form
        noValidate
        onSubmit={create}
        className='flex flex-col gap-4 px-4 pb-4'
      >
        <p className='text-[13px] tabular-nums'>
          <span className='text-muted-foreground'>
            {`Tell me when ${SYMBOL}, now at `}
          </span>
          <span className='font-medium'>{figureOf(last, 2)}</span>
        </p>
        <Segments
          value={direction}
          segments={DIRECTION_SEGMENTS}
          label='Condition'
          className='w-full'
          onValueChange={changeDirection}
        />
        <Field invalid={problem !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Price</FieldLabel>
          <Input
            inputMode='decimal'
            autoComplete='off'
            className='tabular-nums'
            value={priceText}
            onValueChange={setPriceText}
          />
          <ErrorPresence error={problem} />
        </Field>
        <div className='flex flex-col gap-2'>
          <Slider
            value={sliderValue}
            min={-REACH}
            max={REACH}
            step={0.5}
            thumbLabels={SLIDER_LABELS}
            onValueChange={(next) => slide(Number(next))}
          />
          <p className='text-muted-foreground text-center text-xs tabular-nums'>
            {distanceWordsOf(shownPrice, last)}
          </p>
        </div>
        <Button type='submit' size='lg' disabled={problem !== null}>
          <BellIcon />
          Create alert
        </Button>
      </form>
      <AnimatedSize>
        <ul className='flex flex-col px-2 pb-2'>
          {alerts.length === 0 && (
            <li className='text-muted-foreground px-2 py-3 text-[13px]'>
              {`No alerts on ${SYMBOL} yet`}
            </li>
          )}
          {alerts.map((alert) => (
            <li key={alert.id} className={ALERT_ROW}>
              <Switch
                checked={alert.isOn}
                aria-label={`${SYMBOL}: ${alertWordsOf(alert)}`}
                onCheckedChange={(isOn) => turn(alert.id, isOn)}
              />
              <span className='flex min-w-0 flex-1 flex-col tabular-nums'>
                <span className='text-[13px] font-medium'>
                  {alertWordsOf(alert)}
                </span>
                <span className='text-muted-foreground text-xs'>
                  {distanceWordsOf(alert.price, last)}
                </span>
              </span>
              <Button
                variant='ghost'
                size='icon-sm'
                aria-label={`Delete the alert: ${alertWordsOf(alert)}`}
                onClick={() => remove(alert.id)}
              >
                <TrashIcon className='size-3.5' />
              </Button>
            </li>
          ))}
        </ul>
      </AnimatedSize>
    </Panel>
  );
}
