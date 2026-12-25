'use client';

import { useState } from 'react';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import { KanbanBoard, KanbanZone, LANE, LANES } from './_parts/board';
import { LaneHead } from './_parts/lane-head';
import { cardsIn, type Zone } from './_parts/moves';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-5xl flex-col gap-3 rounded-2xl p-3';

const HIGHEST_LIMIT = 6;

const CALM_LINE = 'A machine only takes as many jobs as its limit.';

const JOBS = [
  {
    id: 'print-1',
    name: 'Museum floor plan',
    sheets: '2,000 sheets',
    paper: 'Matt, 135 g',
  },
  {
    id: 'print-2',
    name: 'Seed catalogue',
    sheets: '850 sheets',
    paper: 'Uncoated, 90 g',
  },
  {
    id: 'print-3',
    name: 'Theatre poster',
    sheets: '300 sheets',
    paper: 'Gloss, 170 g',
  },
  {
    id: 'print-4',
    name: 'Ferry timetable',
    sheets: '4,200 sheets',
    paper: 'Recycled, 80 g',
  },
  {
    id: 'print-5',
    name: 'Wine labels',
    sheets: '1,100 sheets',
    paper: 'Adhesive, laid',
  },
  {
    id: 'print-6',
    name: 'Postcards, set of six',
    sheets: '600 sheets',
    paper: 'Board, 300 g',
  },
  {
    id: 'print-7',
    name: 'School yearbook',
    sheets: '1,400 sheets',
    paper: 'Silk, 115 g',
  },
  {
    id: 'print-8',
    name: 'Menu cards',
    sheets: '120 sheets',
    paper: 'Cotton, 250 g',
  },
];

const STAGES = [
  { id: 'queue', title: 'Queue', color: 'var(--series-3)' },
  { id: 'press', title: 'Press', color: 'var(--series-1)' },
  { id: 'cutting', title: 'Cutting', color: 'var(--series-4)' },
  { id: 'packed', title: 'Packed', color: 'var(--series-2)' },
];

type Limits = Record<string, number | undefined>;

const FIRST_LIMITS: Limits = { press: 2, cutting: 2 };

const FIRST_ZONES: Zone[] = [
  { id: 'queue', cards: ['print-3', 'print-4', 'print-8'] },
  { id: 'press', cards: ['print-1', 'print-7'] },
  { id: 'cutting', cards: ['print-5'] },
  { id: 'packed', cards: ['print-2', 'print-6'] },
];

function jobOf(id: string) {
  return JOBS.find((job) => job.id === id) ?? JOBS[0];
}

function stageLabelOf(id: string) {
  return STAGES.find((stage) => stage.id === id)?.title ?? '';
}

function refusalOf(limits: Limits, card: string, id: string) {
  const title = stageLabelOf(id);
  return `${jobOf(card).name} stays where it was. ${title} is full at ${limits[id]}: finish a job there or raise its limit.`;
}

function newsToneOf(isRefusal: boolean) {
  if (isRefusal) {
    return 'text-destructive-ink min-h-8 px-1 text-xs text-pretty';
  }
  return 'text-muted-foreground min-h-8 px-1 text-xs text-pretty';
}

function jobFace(id: string) {
  const job = jobOf(id);

  return (
    <>
      <p className='truncate font-medium'>{job.name}</p>
      <p className='text-muted-foreground truncate text-xs tabular-nums'>
        {job.sheets}
      </p>
      <p className='text-muted-foreground truncate text-xs'>{job.paper}</p>
    </>
  );
}

type LimitButtonsProps = {
  title: string;
  limit: number;
  onChange: (limit: number) => void;
};

function LimitButtons({ title, limit, onChange }: LimitButtonsProps) {
  return (
    <>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Lower the limit of ${title}`}
        disabled={limit === 1}
        focusableWhenDisabled
        onClick={() => onChange(limit - 1)}
      >
        <MinusIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={`Raise the limit of ${title}`}
        disabled={limit === HIGHEST_LIMIT}
        focusableWhenDisabled
        onClick={() => onChange(limit + 1)}
      >
        <PlusIcon />
      </Button>
    </>
  );
}

export default function Kanban03() {
  const [zones, setZones] = useState(FIRST_ZONES);
  const [limits, setLimits] = useState(FIRST_LIMITS);
  const [refusal, setRefusal] = useState<string | null>(null);

  function hasRoom(_card: string, id: string) {
    const limit = limits[id];
    if (limit === undefined) {
      return true;
    }
    return cardsIn(zones, id).length < limit;
  }

  function changeLimit(id: string, limit: number) {
    setLimits({ ...limits, [id]: limit });
    setRefusal(null);
  }

  return (
    <section aria-label='Print shop board' className={FRAME}>
      <h3 className='px-1 text-sm font-medium'>Print room, week 19</h3>
      <KanbanBoard
        zones={zones}
        onZonesChange={setZones}
        labelOf={(id) => jobOf(id).name}
        zoneLabelOf={stageLabelOf}
        face={jobFace}
        accepts={hasRoom}
        onRefuse={(card, id) => setRefusal(refusalOf(limits, card, id))}
        onDrop={() => setRefusal(null)}
      >
        <div className={LANES}>
          {STAGES.map(({ id, title, color }) => {
            const limit = limits[id];
            return (
              <KanbanZone
                key={id}
                id={id}
                empty='No job here'
                className={LANE}
                header={
                  <LaneHead
                    title={title}
                    color={color}
                    count={cardsIn(zones, id).length}
                    limit={limit}
                  >
                    {limit !== undefined && (
                      <LimitButtons
                        title={title}
                        limit={limit}
                        onChange={(next) => changeLimit(id, next)}
                      />
                    )}
                  </LaneHead>
                }
              />
            );
          })}
        </div>
      </KanbanBoard>
      <p aria-live='polite' className={newsToneOf(refusal !== null)}>
        {refusal ?? CALM_LINE}
      </p>
    </section>
  );
}
