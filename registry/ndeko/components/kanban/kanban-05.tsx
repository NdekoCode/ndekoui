'use client';

import { useId, useState } from 'react';

import {
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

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
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-5xl flex-col gap-3 rounded-2xl p-3';

const FOLDED_LANE = 'min-h-64 w-11 shrink-0 snap-start p-1';

const UNFOLD =
  'text-muted-foreground hover:bg-foreground/5 hover:text-foreground focus-visible:ring-ring/25 flex min-h-62 w-full flex-1 cursor-pointer flex-col items-center gap-2 rounded-lg py-2 text-[13px] transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const PEOPLE = [
  {
    id: 'person-1',
    name: 'Yara Conti',
    detail: 'Ran a bakery for six years',
    since: '2 days',
  },
  {
    id: 'person-2',
    name: 'Bram Kessel',
    detail: 'Night shifts are fine',
    since: '4 days',
  },
  {
    id: 'person-3',
    name: 'Adaeze Nwosu',
    detail: 'Trial shift on Thursday',
    since: '1 day',
  },
  {
    id: 'person-4',
    name: 'Finn Aalto',
    detail: 'Weekends only',
    since: '6 days',
  },
  {
    id: 'person-5',
    name: 'Rosa Iglesias',
    detail: 'Offer sent, answers Friday',
    since: '3 days',
  },
  {
    id: 'person-6',
    name: 'Milo Petrov',
    detail: 'Took another job',
    since: '2 weeks',
  },
  {
    id: 'person-7',
    name: 'Greta Holst',
    detail: 'Starts on 1 June',
    since: '5 days',
  },
  {
    id: 'person-8',
    name: 'Sami Rahal',
    detail: 'Ask again in autumn',
    since: '3 weeks',
  },
  {
    id: 'person-9',
    name: 'Wen Zhao',
    detail: 'Second talk with the chef',
    since: '1 day',
  },
];

const STAGES = [
  { id: 'new', title: 'New', color: 'var(--series-3)' },
  { id: 'talk', title: 'Talking', color: 'var(--series-1)' },
  { id: 'offer', title: 'Offer', color: 'var(--series-4)' },
  { id: 'hired', title: 'Hired', color: 'var(--series-2)' },
  { id: 'later', title: 'Not now', color: 'var(--series-5)' },
];

const FIRST_ZONES: Zone[] = [
  { id: 'new', cards: ['person-1', 'person-4', 'person-2'] },
  { id: 'talk', cards: ['person-3', 'person-9'] },
  { id: 'offer', cards: ['person-5'] },
  { id: 'hired', cards: ['person-7'] },
  { id: 'later', cards: ['person-6', 'person-8'] },
];

const FIRST_FOLDED = ['hired', 'later'];

function personOf(id: string) {
  return PEOPLE.find((person) => person.id === id) ?? PEOPLE[0];
}

function stageLabelOf(id: string) {
  return STAGES.find((stage) => stage.id === id)?.title ?? '';
}

function laneClassOf(isFolded: boolean) {
  if (isFolded) {
    return FOLDED_LANE;
  }
  return LANE;
}

function newsOf(landing: Landing | null) {
  if (!landing) {
    return 'A folded column opens when a card is dragged over it.';
  }
  const { name } = personOf(landing.card);
  return `${name} is now in ${stageLabelOf(landing.to)}.`;
}

function personFace(id: string) {
  const person = personOf(id);

  return (
    <div className='flex items-center gap-2'>
      <Avatar seed={person.name} className='size-7 shrink-0' />
      <div className='min-w-0 flex-1'>
        <p className='flex items-baseline justify-between gap-2'>
          <span className='truncate font-medium'>{person.name}</span>
          <span className='text-muted-foreground shrink-0 text-xs tabular-nums'>
            {person.since}
          </span>
        </p>
        <p className='text-muted-foreground truncate text-xs'>
          {person.detail}
        </p>
      </div>
    </div>
  );
}

type FoldingHeadProps = {
  id: string;
  title: string;
  color: string;
  count: number;
  isFolded: boolean;
  onFold: (wantsFold: boolean) => void;
};

function FoldingHead({
  id,
  title,
  color,
  count,
  isFolded,
  onFold,
}: FoldingHeadProps) {
  if (isFolded) {
    return (
      <button
        id={id}
        type='button'
        aria-expanded='false'
        aria-label={`Open ${title}, ${count} inside`}
        className={UNFOLD}
        onClick={() => onFold(false)}
      >
        <ChevronsRightIcon className='size-4 shrink-0' />
        <span aria-hidden='true' className='text-xs tabular-nums'>
          {count}
        </span>
        <span
          aria-hidden='true'
          className='font-medium [writing-mode:vertical-rl]'
        >
          {title}
        </span>
      </button>
    );
  }

  return (
    <LaneHead title={title} color={color} count={count}>
      <Button
        id={id}
        variant='ghost'
        size='icon-sm'
        aria-expanded='true'
        aria-label={`Fold ${title}`}
        onClick={() => onFold(true)}
      >
        <ChevronsLeftIcon />
      </Button>
    </LaneHead>
  );
}

export default function Kanban05() {
  const baseId = useId();
  const [zones, setZones] = useState(FIRST_ZONES);
  const [folded, setFolded] = useState(FIRST_FOLDED);
  const [last, setLast] = useState<Landing | null>(null);

  function unfold(id: string) {
    setFolded((current) => current.filter((listed) => listed !== id));
  }

  function fold(id: string, wantsFold: boolean) {
    focusOn(`${baseId}-${id}`);
    if (wantsFold) {
      setFolded([...folded, id]);
      return;
    }
    unfold(id);
  }

  return (
    <section aria-label='Hiring board' className={FRAME}>
      <div className='px-1'>
        <h3 className='text-sm font-medium'>Kitchen porter, two places</h3>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs text-pretty'
        >
          {newsOf(last)}
        </p>
      </div>
      <KanbanBoard
        zones={zones}
        onZonesChange={setZones}
        labelOf={(id) => personOf(id).name}
        zoneLabelOf={stageLabelOf}
        face={personFace}
        onTarget={unfold}
        onDrop={setLast}
      >
        <div className={cn(LANES, 'items-stretch')}>
          {STAGES.map(({ id, title, color }) => {
            const isFolded = folded.includes(id);
            return (
              <KanbanZone
                key={id}
                id={id}
                empty='Nobody here'
                isFolded={isFolded}
                className={laneClassOf(isFolded)}
                header={
                  <FoldingHead
                    id={`${baseId}-${id}`}
                    title={title}
                    color={color}
                    count={cardsIn(zones, id).length}
                    isFolded={isFolded}
                    onFold={(wantsFold) => fold(id, wantsFold)}
                  />
                }
              />
            );
          })}
        </div>
      </KanbanBoard>
    </section>
  );
}
