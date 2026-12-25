'use client';

import { useState } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Switch } from '@/registry/ndeko/ui/switch';

import { GanttChart } from './_parts/chart';
import {
  dayText,
  endOf,
  isTooEarly,
  moved,
  planNamed,
  pushed,
  replaced,
  type Plan,
} from './_parts/plan';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const FIRST_DAY = '2027-04-05';

const DAYS = 42;

const FIRST_PLANS: readonly Plan[] = [
  {
    id: 'script',
    name: 'Finish the script',
    color: 'var(--series-3)',
    start: 0,
    length: 6,
    progress: 0,
  },
  {
    id: 'places',
    name: 'Find the places',
    color: 'var(--series-3)',
    start: 6,
    length: 5,
    progress: 0,
    after: ['script'],
  },
  {
    id: 'cast',
    name: 'Choose the cast',
    color: 'var(--series-3)',
    start: 6,
    length: 8,
    progress: 0,
    after: ['script'],
  },
  {
    id: 'shoot',
    name: 'Shoot, five days',
    color: 'var(--series-1)',
    start: 14,
    length: 5,
    progress: 0,
    after: ['places', 'cast'],
  },
  {
    id: 'cut',
    name: 'First cut',
    color: 'var(--series-2)',
    start: 20,
    length: 8,
    progress: 0,
    after: ['shoot'],
  },
  {
    id: 'music',
    name: 'Record the music',
    color: 'var(--series-5)',
    start: 21,
    length: 5,
    progress: 0,
    after: ['shoot'],
  },
  {
    id: 'mix',
    name: 'Mix and colours',
    color: 'var(--series-2)',
    start: 28,
    length: 6,
    progress: 0,
    after: ['cut', 'music'],
  },
];

function lastDayOf(plans: readonly Plan[]) {
  const ends = plans.map(endOf);
  return Math.max(...ends) - 1;
}

function orderTextOf(early: number) {
  if (early === 0) {
    return 'Every step waits for the ones before it.';
  }
  if (early === 1) {
    return '1 step starts before the one it needs is finished.';
  }
  return `${early} steps start before the ones they need are finished.`;
}

function orderToneOf(early: number) {
  if (early > 0) {
    return 'text-destructive-ink text-xs text-pretty';
  }
  return 'text-muted-foreground text-xs text-pretty';
}

function selectedTextOf(plan: Plan | undefined) {
  if (!plan) {
    return '';
  }
  const length = countOf(plan.length, 'day');
  const start = dayText(FIRST_DAY, plan.start);
  return `${plan.name}: ${length} from ${start}`;
}

export default function Gantt02() {
  const [plans, setPlans] = useState(FIRST_PLANS);
  const [pushes, setPushes] = useState(true);
  const [selected, setSelected] = useState('cast');
  const selectedPlan = planNamed(plans, selected);
  const early = plans.filter((plan) => isTooEarly(plans, plan)).length;

  function change(changed: Plan) {
    const next = replaced(plans, changed);
    if (pushes) {
      setPlans(pushed(next));
      return;
    }
    setPlans(next);
  }

  function shift(by: number) {
    if (selectedPlan) {
      change(moved(selectedPlan, by, DAYS));
    }
  }

  return (
    <section aria-label='Film schedule' className={FRAME}>
      <div className='flex flex-wrap items-center justify-between gap-3 px-1'>
        <div>
          <h3 className='text-sm font-medium'>Short film, The Salt Road</h3>
          <p
            aria-live='polite'
            className='text-muted-foreground text-xs tabular-nums'
          >
            Ready on {dayText(FIRST_DAY, lastDayOf(plans))}
          </p>
        </div>
        <label className='flex items-center gap-2 text-[13px]'>
          <Switch checked={pushes} onCheckedChange={setPushes} />
          Push the steps that follow
        </label>
      </div>
      <GanttChart
        label='Steps of the film'
        plans={plans}
        firstDay={FIRST_DAY}
        days={DAYS}
        selected={selected}
        onSelect={setSelected}
        onChange={change}
      />
      <div className='flex flex-wrap items-center gap-2 px-1'>
        <p className='min-w-0 flex-1 basis-48 truncate text-[13px] tabular-nums'>
          {selectedTextOf(selectedPlan)}
        </p>
        <Button variant='outline' size='sm' onClick={() => shift(-1)}>
          One day earlier
        </Button>
        <Button variant='outline' size='sm' onClick={() => shift(1)}>
          One day later
        </Button>
      </div>
      <div
        aria-live='polite'
        className='flex min-h-8 items-center justify-between gap-3 px-1'
      >
        <p className={orderToneOf(early)}>{orderTextOf(early)}</p>
        {early > 0 && (
          <Button size='sm' onClick={() => setPlans(pushed(plans))}>
            Put in order
          </Button>
        )}
      </div>
    </section>
  );
}
