'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Chip } from '@/registry/ndeko/ui/chip';

import { KanbanBoard, KanbanZone, LANE, LANES } from './_parts/board';
import { LaneHead } from './_parts/lane-head';
import { cardsIn, type Zone } from './_parts/moves';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const PERSON =
  'focus-visible:ring-ring/40 cursor-pointer rounded-full p-0.5 opacity-60 transition-[opacity,background-color] duration-150 outline-none hover:opacity-100 focus-visible:ring-[3px] aria-pressed:bg-primary aria-pressed:opacity-100';

const LABEL =
  'focus-visible:ring-ring/40 cursor-pointer rounded-full opacity-60 transition-opacity duration-150 outline-none hover:opacity-100 focus-visible:ring-[3px] aria-pressed:opacity-100';

const PEOPLE = ['Edda Storm', 'Jules Okafor', 'Nils Weber', 'Pia Lund'];

const LABELS = [
  { name: 'Beds', color: 'var(--series-2)' },
  { name: 'Water', color: 'var(--series-1)' },
  { name: 'Tools', color: 'var(--series-4)' },
  { name: 'Visitors', color: 'var(--series-5)' },
];

const CHORES = [
  {
    id: 'chore-1',
    title: 'Thin the carrots',
    who: 'Edda Storm',
    label: 'Beds',
  },
  {
    id: 'chore-2',
    title: 'Fix the drip line',
    who: 'Nils Weber',
    label: 'Water',
  },
  {
    id: 'chore-3',
    title: 'Sharpen the hoes',
    who: 'Jules Okafor',
    label: 'Tools',
  },
  {
    id: 'chore-4',
    title: 'Tour for the school',
    who: 'Pia Lund',
    label: 'Visitors',
  },
  {
    id: 'chore-5',
    title: 'Empty the rain barrel',
    who: 'Edda Storm',
    label: 'Water',
  },
  {
    id: 'chore-6',
    title: 'Compost on bed four',
    who: 'Jules Okafor',
    label: 'Beds',
  },
  {
    id: 'chore-7',
    title: 'Paint the visitor sign',
    who: 'Pia Lund',
    label: 'Visitors',
  },
  {
    id: 'chore-8',
    title: 'Order a new spade',
    who: 'Nils Weber',
    label: 'Tools',
  },
  {
    id: 'chore-9',
    title: 'Sow the late beans',
    who: 'Edda Storm',
    label: 'Beds',
  },
];

const STAGES = [
  { id: 'open', title: 'This week', color: 'var(--series-3)' },
  { id: 'doing', title: 'Started', color: 'var(--series-1)' },
  { id: 'done', title: 'Done', color: 'var(--series-2)' },
];

type Chore = (typeof CHORES)[number];

type Filter = {
  people: string[];
  labels: string[];
};

const NO_FILTER: Filter = { people: [], labels: [] };

const FIRST_ZONES: Zone[] = [
  { id: 'open', cards: ['chore-1', 'chore-2', 'chore-4', 'chore-8'] },
  { id: 'doing', cards: ['chore-3', 'chore-6', 'chore-7'] },
  { id: 'done', cards: ['chore-5', 'chore-9'] },
];

function choreOf(id: string) {
  return CHORES.find((chore) => chore.id === id) ?? CHORES[0];
}

function labelOf(id: string) {
  const chore = choreOf(id);
  return `${chore.title}, ${chore.label}, ${chore.who}`;
}

function stageLabelOf(id: string) {
  return STAGES.find((stage) => stage.id === id)?.title ?? '';
}

function isUnfiltered(filter: Filter) {
  return filter.people.length === 0 && filter.labels.length === 0;
}

function fits(wanted: string[], value: string) {
  return wanted.length === 0 || wanted.includes(value);
}

function shows(filter: Filter, chore: Chore) {
  return fits(filter.people, chore.who) && fits(filter.labels, chore.label);
}

function toggledIn(list: string[], value: string) {
  if (list.includes(value)) {
    return list.filter((listed) => listed !== value);
  }
  return [...list, value];
}

function emptyTextOf(zones: Zone[], id: string) {
  const hidden = cardsIn(zones, id).length;
  if (hidden === 0) {
    return 'Nothing here';
  }
  return `${countOf(hidden, 'chore')} hidden by the filter`;
}

function shownTextOf(filter: Filter) {
  if (isUnfiltered(filter)) {
    return `All ${CHORES.length} chores`;
  }
  const shown = CHORES.filter((chore) => shows(filter, chore));
  return `${shown.length} of ${CHORES.length} chores`;
}

function choreFace(id: string) {
  const chore = choreOf(id);
  const color = LABELS.find((label) => label.name === chore.label)?.color;

  return (
    <>
      <p className='font-medium text-pretty'>{chore.title}</p>
      <div className='mt-1.5 flex items-center justify-between gap-2'>
        <Chip color={color}>{chore.label}</Chip>
        <Avatar seed={chore.who} className='size-5' />
      </div>
    </>
  );
}

export default function Kanban08() {
  const [zones, setZones] = useState(FIRST_ZONES);
  const [filter, setFilter] = useState(NO_FILTER);

  function shownIn(id: string) {
    const cards = cardsIn(zones, id);
    return cards.filter((card) => shows(filter, choreOf(card)));
  }

  function togglePerson(name: string) {
    setFilter({ ...filter, people: toggledIn(filter.people, name) });
  }

  function toggleLabel(name: string) {
    setFilter({ ...filter, labels: toggledIn(filter.labels, name) });
  }

  return (
    <section aria-label='Garden board' className={FRAME}>
      <div className='flex flex-wrap items-center gap-x-4 gap-y-2 px-1'>
        <h3 className='text-sm font-medium'>Mill Lane garden</h3>
        <div
          role='group'
          aria-label='Filter by person'
          className='flex items-center'
        >
          {PEOPLE.map((name) => (
            <button
              key={name}
              type='button'
              title={name}
              aria-label={name}
              aria-pressed={filter.people.includes(name)}
              className={PERSON}
              onClick={() => togglePerson(name)}
            >
              <Avatar seed={name} className='size-6' />
            </button>
          ))}
        </div>
        <div
          role='group'
          aria-label='Filter by label'
          className='flex flex-wrap items-center gap-1'
        >
          {LABELS.map(({ name, color }) => (
            <button
              key={name}
              type='button'
              aria-pressed={filter.labels.includes(name)}
              className={LABEL}
              onClick={() => toggleLabel(name)}
            >
              <Chip color={color}>{name}</Chip>
            </button>
          ))}
        </div>
        <div className='ms-auto flex h-7 items-center gap-2'>
          <p
            aria-live='polite'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {shownTextOf(filter)}
          </p>
          {!isUnfiltered(filter) && (
            <Button
              variant='ghost'
              size='sm'
              onClick={() => setFilter(NO_FILTER)}
            >
              Show all
            </Button>
          )}
        </div>
      </div>
      <KanbanBoard
        zones={zones}
        onZonesChange={setZones}
        labelOf={labelOf}
        zoneLabelOf={stageLabelOf}
        face={choreFace}
      >
        <div className={cn(LANES, 'min-h-72')}>
          {STAGES.map(({ id, title, color }) => {
            const shown = shownIn(id);
            return (
              <KanbanZone
                key={id}
                id={id}
                empty={emptyTextOf(zones, id)}
                cards={shown}
                className={LANE}
                header={
                  <LaneHead title={title} color={color} count={shown.length} />
                }
              />
            );
          })}
        </div>
      </KanbanBoard>
    </section>
  );
}
