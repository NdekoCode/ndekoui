'use client';

import { useState } from 'react';

import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';

import {
  KanbanBoard,
  KanbanZone,
  LANE,
  LANES,
  type Landing,
} from './_parts/board';
import { LaneHead } from './_parts/lane-head';
import { cardsIn, sentTo, type Zone } from './_parts/moves';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const BAR =
  'bg-card hairline-ring ring-border flex min-h-11 flex-wrap items-center gap-2 rounded-xl px-3 py-1.5';

const PARCELS = [
  {
    id: 'return-1',
    item: 'Pocket watch',
    reason: 'Colour is darker than shown',
  },
  { id: 'return-2', item: 'Typewriter', reason: 'Arrived with a bent key' },
  { id: 'return-3', item: 'Printed scarf', reason: 'Too short' },
  { id: 'return-4', item: 'Enamel mug', reason: 'The rim is chipped' },
  { id: 'return-5', item: 'Rain jacket, L', reason: 'Too large' },
  { id: 'return-6', item: 'E-reader', reason: 'Ordered twice' },
  { id: 'return-7', item: 'Wall clock', reason: 'Does not start' },
  { id: 'return-8', item: 'Canvas backpack', reason: 'Changed their mind' },
];

const STAGES = [
  { id: 'arrived', title: 'Arrived', color: 'var(--series-3)' },
  { id: 'checked', title: 'Checked', color: 'var(--series-1)' },
  { id: 'refunded', title: 'Refunded', color: 'var(--series-2)' },
];

const FIRST_ZONES: Zone[] = [
  {
    id: 'arrived',
    cards: ['return-1', 'return-2', 'return-3', 'return-5', 'return-8'],
  },
  { id: 'checked', cards: ['return-4', 'return-6'] },
  { id: 'refunded', cards: ['return-7'] },
];

const FIRST_PICKED: string[] = ['return-3', 'return-5'];

function parcelOf(id: string) {
  return PARCELS.find((parcel) => parcel.id === id) ?? PARCELS[0];
}

function stageLabelOf(id: string) {
  return STAGES.find((stage) => stage.id === id)?.title ?? '';
}

function inBoardOrder(zones: Zone[], picked: string[]) {
  const cards = zones.flatMap((zone) => zone.cards);
  return cards.filter((card) => picked.includes(card));
}

function allSentTo(zones: Zone[], picked: string[], id: string) {
  let next = zones;
  for (const card of inBoardOrder(zones, picked)) {
    next = sentTo(next, card, id);
  }
  return next;
}

/** Puts the other ticked cards right after the one that was dropped. */
function gathered(zones: Zone[], picked: string[], landing: Landing) {
  const ordered = inBoardOrder(landing.before, picked);
  const followers = ordered.filter((card) => card !== landing.card);
  return zones.map((zone) => {
    const cards = zone.cards.filter((card) => !followers.includes(card));
    if (zone.id !== landing.to) {
      return { ...zone, cards };
    }
    const after = cards.indexOf(landing.card) + 1;
    return { ...zone, cards: cards.toSpliced(after, 0, ...followers) };
  });
}

function pickedTextOf(count: number) {
  if (count === 0) {
    return 'Tick parcels to move several at once';
  }
  return `${countOf(count, 'parcel')} ticked`;
}

function parcelFace(id: string) {
  const parcel = parcelOf(id);

  return (
    <div className='flex items-center gap-2.5 pe-6'>
      <MeshTile seed={parcel.item} className='size-8 shrink-0 rounded-md' />
      <div className='min-w-0'>
        <p className='truncate font-medium'>{parcel.item}</p>
        <p className='text-muted-foreground truncate text-xs'>
          {parcel.reason}
        </p>
      </div>
    </div>
  );
}

export default function Kanban07() {
  const [zones, setZones] = useState(FIRST_ZONES);
  const [picked, setPicked] = useState(FIRST_PICKED);
  const [news, setNews] = useState('');
  const isIdle = picked.length === 0;

  function toggle(id: string) {
    if (picked.includes(id)) {
      setPicked(picked.filter((listed) => listed !== id));
      return;
    }
    setPicked([...picked, id]);
  }

  function tellMoved(id: string) {
    setNews(`${countOf(picked.length, 'parcel')} moved to ${stageLabelOf(id)}`);
    setPicked([]);
  }

  function land(landing: Landing) {
    if (!picked.includes(landing.card)) {
      return;
    }
    setZones((current) => gathered(current, picked, landing));
    tellMoved(landing.to);
  }

  function send(id: string) {
    setZones(allSentTo(zones, picked, id));
    tellMoved(id);
  }

  function stackOf(id: string) {
    if (picked.includes(id)) {
      return picked.length;
    }
    return 1;
  }

  function tools(id: string) {
    return (
      <div className='absolute end-2.5 top-2.5 flex'>
        <Checkbox
          checked={picked.includes(id)}
          aria-label={`Tick ${parcelOf(id).item}`}
          onCheckedChange={() => toggle(id)}
        />
      </div>
    );
  }

  return (
    <section aria-label='Returns board' className={FRAME}>
      <div className='flex items-baseline justify-between gap-3 px-1'>
        <h3 className='truncate text-sm font-medium'>Returns, this morning</h3>
        <p
          aria-live='polite'
          className='text-muted-foreground shrink-0 text-xs'
        >
          {news}
        </p>
      </div>
      <KanbanBoard
        zones={zones}
        onZonesChange={setZones}
        labelOf={(id) => parcelOf(id).item}
        zoneLabelOf={stageLabelOf}
        face={parcelFace}
        tools={tools}
        stackOf={stackOf}
        onDrop={land}
      >
        <div className={LANES}>
          {STAGES.map(({ id, title, color }) => (
            <KanbanZone
              key={id}
              id={id}
              empty='No parcel here'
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
      <div role='group' aria-label='Ticked parcels' className={BAR}>
        <p className='text-[13px] tabular-nums'>
          {pickedTextOf(picked.length)}
        </p>
        <div className='ms-auto flex flex-wrap items-center gap-1'>
          {STAGES.map(({ id, title }) => (
            <Button
              key={id}
              variant='outline'
              size='sm'
              disabled={isIdle}
              onClick={() => send(id)}
            >
              {`To ${title}`}
            </Button>
          ))}
          <Button
            variant='ghost'
            size='sm'
            disabled={isIdle}
            onClick={() => setPicked([])}
          >
            Untick all
          </Button>
        </div>
      </div>
    </section>
  );
}
