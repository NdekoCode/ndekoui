'use client';

import { useState } from 'react';

import { ClockIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';

import {
  KanbanBoard,
  KanbanZone,
  LANE,
  LANES,
  type Landing,
} from './_parts/board';
import { LaneHead } from './_parts/lane-head';
import { cardsIn, type Zone } from './_parts/moves';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const JOBS = [
  {
    id: 'job-1',
    bike: 'Green city bike',
    work: 'Brake pads and a new cable',
    owner: 'Tove Lind',
    promised: 'Today, 17:00',
  },
  {
    id: 'job-2',
    bike: 'Folding bike',
    work: 'Hinge is loose',
    owner: 'Omar Sall',
    promised: 'Tomorrow',
  },
  {
    id: 'job-3',
    bike: 'Cargo bike with box',
    work: 'Puncture, back wheel',
    owner: 'Ines Rocha',
    promised: 'Today, 15:30',
  },
  {
    id: 'job-4',
    bike: 'Road bike, 56 cm',
    work: 'Gears jump under load',
    owner: 'Kai Brandt',
    promised: 'Thursday',
  },
  {
    id: 'job-5',
    bike: "Child's bike, red",
    work: 'Raise the saddle, check chain',
    owner: 'Lena Moss',
    promised: 'Friday',
  },
  {
    id: 'job-6',
    bike: 'Touring bike',
    work: 'Full service',
    owner: 'Per Holm',
    promised: 'Ready since Monday',
  },
  {
    id: 'job-7',
    bike: 'Old tandem',
    work: 'New tyres, both wheels',
    owner: 'Ana Vidal',
    promised: 'Friday',
  },
];

const STAGES = [
  {
    id: 'waiting',
    title: 'Waiting',
    color: 'var(--series-3)',
    empty: 'Nobody is waiting',
  },
  {
    id: 'stand',
    title: 'On the stand',
    color: 'var(--series-1)',
    empty: 'The stand is free',
  },
  {
    id: 'ready',
    title: 'Ready',
    color: 'var(--series-2)',
    empty: 'Nothing to pick up',
  },
];

const FIRST_ZONES: Zone[] = [
  { id: 'waiting', cards: ['job-2', 'job-4', 'job-5', 'job-7'] },
  { id: 'stand', cards: ['job-1', 'job-3'] },
  { id: 'ready', cards: ['job-6'] },
];

function jobOf(id: string) {
  return JOBS.find((job) => job.id === id) ?? JOBS[0];
}

function stageLabelOf(id: string) {
  return STAGES.find((stage) => stage.id === id)?.title ?? '';
}

function readyTextOf(zones: Zone[]) {
  const count = cardsIn(zones, 'ready').length;
  if (count === 0) {
    return 'No bike to pick up';
  }
  return `${countOf(count, 'bike')} to pick up`;
}

function movedTextOf(landing: Landing | null) {
  if (!landing) {
    return 'Drag a card, or focus it and press Space.';
  }
  const { bike } = jobOf(landing.card);
  return `${bike}: ${stageLabelOf(landing.to)}`;
}

function jobFace(id: string) {
  const job = jobOf(id);

  return (
    <div className='flex flex-col gap-2'>
      <div className='min-w-0'>
        <p className='truncate font-medium'>{job.bike}</p>
        <p className='text-muted-foreground text-xs text-pretty'>{job.work}</p>
      </div>
      <div className='text-muted-foreground flex items-center gap-1.5 text-xs'>
        <Avatar seed={job.owner} className='size-5' />
        <span className='min-w-0 truncate'>{job.owner}</span>
        <span className='ms-auto flex shrink-0 items-center gap-1 tabular-nums'>
          <ClockIcon className='size-3' />
          {job.promised}
        </span>
      </div>
    </div>
  );
}

export default function Kanban01() {
  const [zones, setZones] = useState(FIRST_ZONES);
  const [last, setLast] = useState<Landing | null>(null);

  function undo() {
    if (!last) {
      return;
    }
    setZones(last.before);
    setLast(null);
  }

  return (
    <section aria-label='Repair board' className={FRAME}>
      <div className='flex items-baseline justify-between gap-3 px-1'>
        <h3 className='truncate text-sm font-medium'>
          Harbour Cycles, repairs
        </h3>
        <p className='text-muted-foreground shrink-0 text-xs tabular-nums'>
          {readyTextOf(zones)}
        </p>
      </div>
      <KanbanBoard
        zones={zones}
        onZonesChange={setZones}
        labelOf={(id) => jobOf(id).bike}
        zoneLabelOf={stageLabelOf}
        face={jobFace}
        onDrop={setLast}
      >
        <div className={LANES}>
          {STAGES.map(({ id, title, color, empty }) => (
            <KanbanZone
              key={id}
              id={id}
              empty={empty}
              className={LANE}
              header={
                <LaneHead
                  title={title}
                  color={color}
                  count={cardsIn(zones, id).length}
                />
              }
            />
          ))}
        </div>
      </KanbanBoard>
      <div className='flex h-8 items-center justify-between gap-3 px-1'>
        <p
          aria-live='polite'
          className='text-muted-foreground min-w-0 truncate text-xs'
        >
          {movedTextOf(last)}
        </p>
        {last && (
          <Button variant='ghost' size='sm' onClick={undo}>
            Undo the move
          </Button>
        )}
      </div>
    </section>
  );
}
