'use client';

import { useState } from 'react';

import {
  CheckIcon,
  TriangleAlertIcon,
  UndoIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';

import { GanttChart } from './_parts/chart';
import {
  endOf,
  isSamePlan,
  planNamed,
  replaced,
  spanText,
  type Plan,
} from './_parts/plan';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const FIRST_DAY = '2027-09-06';

const DAYS = 28;

const TEAM = [
  { who: 'Nils Weber', color: 'var(--series-1)' },
  { who: 'Pia Lund', color: 'var(--series-2)' },
  { who: 'Jules Okafor', color: 'var(--series-4)' },
];

const FIRST_PLANS: readonly Plan[] = [
  {
    id: 'ground',
    name: 'Level the ground',
    who: 'Nils Weber',
    color: 'var(--series-1)',
    start: 0,
    length: 4,
    progress: 0,
  },
  {
    id: 'frame',
    name: 'Raise the frame',
    who: 'Nils Weber',
    color: 'var(--series-1)',
    start: 3,
    length: 6,
    progress: 0,
  },
  {
    id: 'glass',
    name: 'Fit the glass',
    who: 'Pia Lund',
    color: 'var(--series-2)',
    start: 9,
    length: 5,
    progress: 0,
  },
  {
    id: 'water',
    name: 'Lay the water pipe',
    who: 'Jules Okafor',
    color: 'var(--series-4)',
    start: 7,
    length: 4,
    progress: 0,
  },
  {
    id: 'beds',
    name: 'Build six beds',
    who: 'Pia Lund',
    color: 'var(--series-2)',
    start: 14,
    length: 6,
    progress: 0,
  },
  {
    id: 'soil',
    name: 'Bring in the soil',
    who: 'Jules Okafor',
    color: 'var(--series-4)',
    start: 20,
    length: 4,
    progress: 0,
  },
];

function sharedDaysOf(plans: readonly Plan[], who: string) {
  const own = plans.filter((plan) => plan.who === who);
  let shared = 0;
  for (let day = 0; day < DAYS; day += 1) {
    const busy = own.filter((plan) => plan.start <= day && day < endOf(plan));
    if (busy.length > 1) {
      shared += 1;
    }
  }
  return shared;
}

function areSamePlans(plans: readonly Plan[], others: readonly Plan[]) {
  return plans.every((plan, index) => isSamePlan(plan, others[index]));
}

function newsOf(plan: Plan | undefined) {
  if (!plan) {
    return 'Drag a bar to move it, or its right edge to change its length.';
  }
  const span = spanText(FIRST_DAY, plan);
  const length = countOf(plan.length, 'day');
  return `${plan.name}: ${span}, ${length}`;
}

function Load({ shared }: { shared: number }) {
  if (shared > 0) {
    return (
      <p className='text-warning-foreground flex items-center gap-1 text-xs tabular-nums'>
        <TriangleAlertIcon className='size-3 shrink-0' />
        Booked twice on {countOf(shared, 'day')}
      </p>
    );
  }
  return (
    <p className='text-muted-foreground flex items-center gap-1 text-xs tabular-nums'>
      <CheckIcon className='size-3 shrink-0' />
      No clash
    </p>
  );
}

type MateProps = {
  who: string;
  color: string;
  shared: number;
};

function Mate({ who, color, shared }: MateProps) {
  return (
    <li className='bg-card hairline-ring ring-border flex min-w-0 items-center gap-2.5 rounded-xl p-2.5'>
      <Avatar seed={who} className='size-7 shrink-0' />
      <div className='min-w-0'>
        <p className='flex items-center gap-1.5 text-[13px] font-medium'>
          <span className='truncate'>{who}</span>
          <span
            aria-hidden='true'
            style={{ background: color }}
            className='size-2 shrink-0 rounded-full'
          />
        </p>
        <Load shared={shared} />
      </div>
    </li>
  );
}

export default function Gantt03() {
  const [plans, setPlans] = useState(FIRST_PLANS);
  const [past, setPast] = useState<(readonly Plan[])[]>([]);
  const [touched, setTouched] = useState<string | null>(null);
  const canUndo = past.some((saved) => !areSamePlans(saved, plans));

  function save() {
    const last = past.at(-1);
    const isSaved = last !== undefined && areSamePlans(last, plans);
    if (!isSaved) {
      setPast([...past, plans]);
    }
  }

  function change(changed: Plan) {
    setPlans(replaced(plans, changed));
    setTouched(changed.id);
  }

  function undo() {
    const index = past.findLastIndex((saved) => !areSamePlans(saved, plans));
    if (index === -1) {
      return;
    }
    setPlans(past[index]);
    setPast(past.slice(0, index));
  }

  return (
    <section aria-label='Greenhouse plan' className={FRAME}>
      <div className='flex items-center justify-between gap-3 px-1'>
        <div className='min-w-0'>
          <h3 className='text-sm font-medium'>Greenhouse, four weeks</h3>
          <p
            aria-live='polite'
            className='text-muted-foreground text-xs text-pretty tabular-nums'
          >
            {newsOf(planNamed(plans, touched))}
          </p>
        </div>
        <Button
          variant='outline'
          size='sm'
          disabled={!canUndo}
          focusableWhenDisabled
          onClick={undo}
        >
          <UndoIcon />
          Undo
        </Button>
      </div>
      <GanttChart
        label='Greenhouse jobs'
        plans={plans}
        firstDay={FIRST_DAY}
        days={DAYS}
        zoom='Day'
        selected={touched}
        onSelect={setTouched}
        onGrab={save}
        onChange={change}
      />
      <ul aria-label='Team' className='grid gap-2 sm:grid-cols-3'>
        {TEAM.map(({ who, color }) => (
          <Mate
            key={who}
            who={who}
            color={color}
            shared={sharedDaysOf(plans, who)}
          />
        ))}
      </ul>
    </section>
  );
}
