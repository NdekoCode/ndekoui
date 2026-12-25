'use client';

import { useState } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Segments } from '@/registry/ndeko/ui/segments';

import { GanttChart } from './_parts/chart';
import {
  dayText,
  endOf,
  planNamed,
  spanText,
  ZOOMS,
  type Plan,
  type Zoom,
} from './_parts/plan';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const FIRST_DAY = '2027-03-01';

const DAYS = 98;

const TODAY = 24;

const PLANS: readonly Plan[] = [
  {
    id: 'strip',
    name: 'Strip the old room',
    who: 'Tomas Reyes',
    color: 'var(--series-4)',
    start: 0,
    length: 8,
    progress: 100,
  },
  {
    id: 'wiring',
    name: 'Wiring and pipes',
    who: 'Hana Suzuki',
    color: 'var(--series-1)',
    start: 7,
    length: 14,
    progress: 100,
  },
  {
    id: 'floor',
    name: 'Oak floor',
    who: 'Tomas Reyes',
    color: 'var(--series-4)',
    start: 21,
    length: 10,
    progress: 40,
  },
  {
    id: 'counter',
    name: 'Build the counter',
    who: 'Ravi Menon',
    color: 'var(--series-2)',
    start: 28,
    length: 18,
    progress: 15,
  },
  {
    id: 'permit',
    name: 'Kitchen inspection',
    who: 'Clara Voss',
    color: 'var(--series-3)',
    start: 45,
    length: 3,
    progress: 0,
  },
  {
    id: 'paint',
    name: 'Paint and lights',
    who: 'Hana Suzuki',
    color: 'var(--series-1)',
    start: 49,
    length: 13,
    progress: 0,
  },
  {
    id: 'trial',
    name: 'Trial evenings',
    who: 'Clara Voss',
    color: 'var(--series-5)',
    start: 70,
    length: 15,
    progress: 0,
  },
];

const ZOOM_SEGMENTS = ZOOMS.map((zoom) => ({ value: zoom, label: zoom }));

function whenTextOf(plan: Plan) {
  const until = plan.start - TODAY;
  const left = endOf(plan) - TODAY;
  if (left <= 0) {
    return 'Finished';
  }
  if (until > 0) {
    return `Starts in ${countOf(until, 'day')}`;
  }
  return `${countOf(left, 'day')} left`;
}

function PlanLine({ plan }: { plan: Plan }) {
  return (
    <div aria-live='polite' className='flex min-h-10 items-center gap-2.5 px-1'>
      <Avatar seed={plan.who} className='size-8 shrink-0' />
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{plan.name}</p>
        <p className='text-muted-foreground truncate text-xs tabular-nums'>
          {plan.who}, {spanText(FIRST_DAY, plan)}
        </p>
      </div>
      <div className='shrink-0 text-end text-xs tabular-nums'>
        <p>{plan.progress}% done</p>
        <p className='text-muted-foreground'>{whenTextOf(plan)}</p>
      </div>
    </div>
  );
}

export default function Gantt01() {
  const [zoom, setZoom] = useState<Zoom>('Week');
  const [selected, setSelected] = useState('floor');
  const shown = planNamed(PLANS, selected);

  return (
    <section aria-label='Works calendar' className={FRAME}>
      <div className='flex flex-wrap items-center justify-between gap-3 px-1'>
        <div>
          <h3 className='text-sm font-medium'>Corner café, the works</h3>
          <p className='text-muted-foreground text-xs tabular-nums'>
            Today is {dayText(FIRST_DAY, TODAY)}
          </p>
        </div>
        <Segments
          label='Scale of the calendar'
          value={zoom}
          segments={ZOOM_SEGMENTS}
          onValueChange={setZoom}
        />
      </div>
      <GanttChart
        label='Works from March to June'
        plans={PLANS}
        firstDay={FIRST_DAY}
        days={DAYS}
        zoom={zoom}
        today={TODAY}
        selected={selected}
        onSelect={setSelected}
      />
      {shown && <PlanLine plan={shown} />}
    </section>
  );
}
