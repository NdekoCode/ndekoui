'use client';

import { useEffect, useState } from 'react';

import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Sortable } from '@/registry/ndeko/ui/sortable';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ITEM = 'bg-background shadow-none';

const SAVE_MS = 900;

const COVERED = 2;

const ROLES = ['Called first', 'After 10 min', 'After 20 min', 'After 30 min'];

const RESPONDERS = [
  {
    name: 'Halima Doru',
    detail: 'Answers within 5 minutes',
  },
  {
    name: 'Bram Ostrow',
    detail: 'Answers within 15 minutes',
  },
  {
    name: 'Yuna Castell',
    detail: 'Off on Thursday',
  },
  {
    name: 'Pieter Lomax',
    detail: 'Manager, last resort',
  },
];

type Responder = (typeof RESPONDERS)[number];

type SaveState = 'idle' | 'saving' | 'saved';

function roleToneOf(rank: number) {
  if (rank < COVERED) {
    return 'info';
  }
  return 'secondary';
}

function statusOf(state: SaveState, isChanged: boolean) {
  if (state === 'saving') {
    return 'Saving the new order';
  }
  if (isChanged) {
    return 'The new order is not saved yet.';
  }
  if (state === 'saved') {
    return 'Saved, it applies to the next call.';
  }
  return 'This order applies to tonight.';
}

function saveLabelOf(isSaving: boolean) {
  if (isSaving) {
    return 'Saving';
  }
  return 'Save the order';
}

type ResponderRowProps = { responder: Responder; rank: number };

function ResponderRow({ responder, rank }: ResponderRowProps) {
  return (
    <div className='flex items-center gap-3 p-2.5'>
      <span className='text-muted-foreground w-4 text-center text-xs tabular-nums'>
        {rank + 1}
      </span>
      <Avatar seed={responder.name} className='size-8 shrink-0' />
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{responder.name}</p>
        <p className='text-muted-foreground truncate text-xs'>
          {responder.detail}
        </p>
      </div>
      <Badge variant={roleToneOf(rank)}>{ROLES[rank]}</Badge>
    </div>
  );
}

export default function Sortable03() {
  const [order, setOrder] = useState(RESPONDERS);
  const [saved, setSaved] = useState(RESPONDERS);
  const [state, setState] = useState<SaveState>('idle');
  const isChanged = order.some((responder, rank) => responder !== saved[rank]);
  const isSaving = state === 'saving';
  const isStill = !isChanged || isSaving;

  useEffect(() => {
    if (!isSaving) {
      return;
    }
    const timer = setTimeout(() => {
      setSaved(order);
      setState('saved');
    }, SAVE_MS);
    return () => clearTimeout(timer);
  }, [isSaving, order]);

  return (
    <section aria-label='Night calls' className={CARD}>
      <div>
        <h3 className='text-sm font-medium'>Who is called at night</h3>
        <p className='text-muted-foreground text-xs'>
          From the first person to the last, until somebody answers.
        </p>
      </div>
      <Sortable
        items={order}
        aria-label='People to call, in order'
        itemClassName={ITEM}
        onReorder={setOrder}
        getKey={(responder) => responder.name}
        getLabel={(responder) => responder.name}
        renderItem={(responder) => (
          <ResponderRow responder={responder} rank={order.indexOf(responder)} />
        )}
      />
      <div className='flex flex-wrap items-center gap-2'>
        <p
          aria-live='polite'
          className='text-muted-foreground min-w-40 flex-1 text-xs'
        >
          {statusOf(state, isChanged)}
        </p>
        <Button
          variant='ghost'
          disabled={isStill}
          onClick={() => setOrder(saved)}
        >
          Discard
        </Button>
        <Button disabled={isStill} onClick={() => setState('saving')}>
          {saveLabelOf(isSaving)}
        </Button>
      </div>
    </section>
  );
}
