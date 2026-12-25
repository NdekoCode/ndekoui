'use client';

import { useState } from 'react';

import { Avatar } from '@/registry/ndeko/ui/avatar';

import { KanbanBoard, KanbanZone, type Landing } from './_parts/board';
import { cardsIn, type Zone } from './_parts/moves';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const GRID =
  'grid min-w-[42rem] grid-cols-[8.5rem_repeat(3,minmax(0,1fr))] items-stretch gap-2 p-1';

const COOKS = [
  { id: 'mira', name: 'Mira Oduya' },
  { id: 'idris', name: 'Idris Vale' },
  { id: 'sana', name: 'Sana Koch' },
];

const STAGES = [
  { id: 'prepare', title: 'To prepare' },
  { id: 'cook', title: 'On the stove' },
  { id: 'plate', title: 'Plated' },
];

const EVENING_MINUTES = 90;

const DISHES = [
  { id: 'dish-1', name: 'Beetroot tartare', guests: 80, minutes: 40 },
  { id: 'dish-2', name: 'Smoked trout', guests: 64, minutes: 35 },
  { id: 'dish-3', name: 'Barley risotto', guests: 80, minutes: 55 },
  { id: 'dish-4', name: 'Roast carrots', guests: 80, minutes: 30 },
  { id: 'dish-5', name: "Children's pasta", guests: 11, minutes: 15 },
  { id: 'dish-6', name: 'Almond cake', guests: 80, minutes: 45 },
  { id: 'dish-7', name: 'Poached pears', guests: 24, minutes: 25 },
];

const FIRST_ZONES: Zone[] = [
  { id: 'mira:prepare', cards: ['dish-4'] },
  { id: 'mira:cook', cards: ['dish-3'] },
  { id: 'mira:plate', cards: ['dish-1'] },
  { id: 'idris:prepare', cards: ['dish-5'] },
  { id: 'idris:cook', cards: ['dish-2'] },
  { id: 'idris:plate', cards: [] },
  { id: 'sana:prepare', cards: ['dish-7'] },
  { id: 'sana:cook', cards: ['dish-6'] },
  { id: 'sana:plate', cards: [] },
];

function dishOf(id: string) {
  return DISHES.find((dish) => dish.id === id) ?? DISHES[0];
}

function cellOf(cook: string, stage: string) {
  return `${cook}:${stage}`;
}

function cellLabelOf(cell: string) {
  const [cookId, stageId] = cell.split(':');
  const cook = COOKS.find((listed) => listed.id === cookId);
  const stage = STAGES.find((listed) => listed.id === stageId);
  return `${cook?.name}, ${stage?.title}`;
}

function minutesLeftOf(zones: Zone[], cook: string) {
  const toPrepare = cardsIn(zones, cellOf(cook, 'prepare'));
  const toCook = cardsIn(zones, cellOf(cook, 'cook'));
  let minutes = 0;
  for (const id of [...toPrepare, ...toCook]) {
    minutes += dishOf(id).minutes;
  }
  return minutes;
}

function loadTextOf(minutes: number) {
  if (minutes === 0) {
    return 'Free now';
  }
  return `${minutes} min left`;
}

function loadToneOf(minutes: number) {
  if (minutes > EVENING_MINUTES) {
    return 'text-warning-foreground text-xs tabular-nums transition-colors duration-150';
  }
  return 'text-muted-foreground text-xs tabular-nums transition-colors duration-150';
}

function newsOf(landing: Landing | null) {
  if (!landing) {
    return 'Move a dish down to hand it to another cook.';
  }
  return `${dishOf(landing.card).name}: ${cellLabelOf(landing.to)}`;
}

function dishFace(id: string) {
  const dish = dishOf(id);

  return (
    <>
      <p className='truncate font-medium'>{dish.name}</p>
      <p className='text-muted-foreground flex justify-between gap-2 text-xs tabular-nums'>
        <span>{`${dish.guests} plates`}</span>
        <span>{`${dish.minutes} min`}</span>
      </p>
    </>
  );
}

function CookHead({ name, minutes }: { name: string; minutes: number }) {
  return (
    <div className='flex min-w-0 flex-col gap-1.5 px-1 py-2'>
      <Avatar seed={name} className='size-7' />
      <p className='truncate text-[13px] font-medium'>{name}</p>
      <p className={loadToneOf(minutes)}>{loadTextOf(minutes)}</p>
    </div>
  );
}

export default function Kanban02() {
  const [zones, setZones] = useState(FIRST_ZONES);
  const [last, setLast] = useState<Landing | null>(null);

  return (
    <section aria-label='Kitchen board' className={FRAME}>
      <div className='px-1'>
        <h3 className='text-sm font-medium'>Saturday wedding, kitchen</h3>
        <p
          aria-live='polite'
          className='text-muted-foreground truncate text-xs'
        >
          {newsOf(last)}
        </p>
      </div>
      <KanbanBoard
        zones={zones}
        onZonesChange={setZones}
        labelOf={(id) => dishOf(id).name}
        zoneLabelOf={cellLabelOf}
        face={dishFace}
        onDrop={setLast}
      >
        <div className='overflow-x-auto overscroll-x-contain'>
          <div className={GRID}>
            <span />
            {STAGES.map(({ id, title }) => (
              <h4
                key={id}
                className='text-muted-foreground px-2 text-xs font-medium'
              >
                {title}
              </h4>
            ))}
            {COOKS.map((cook) => (
              <div key={cook.id} className='contents'>
                <CookHead
                  name={cook.name}
                  minutes={minutesLeftOf(zones, cook.id)}
                />
                {STAGES.map((stage) => (
                  <KanbanZone
                    key={stage.id}
                    id={cellOf(cook.id, stage.id)}
                    empty={`Nothing ${stage.title.toLowerCase()}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </KanbanBoard>
    </section>
  );
}
