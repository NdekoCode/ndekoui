'use client';

import { useState } from 'react';

import { CheckIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Sortable } from '@/registry/ndeko/ui/sortable';

import { CARD } from './_parts/looks';

const WISHES = [
  'Open on Mondays',
  'Smaller loaves',
  'A coffee counter',
  'Order from your phone',
  'Bread for the dog',
];

const PLACES = ['First', 'Second', 'Third'];

const KEPT = PLACES.length;

const NUMBER =
  'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors duration-200';

function placeClassOf(place: number) {
  if (place < KEPT) {
    return 'bg-primary text-primary-foreground';
  }
  return 'bg-foreground/[0.06] text-muted-foreground';
}

function textClassOf(place: number) {
  if (place < KEPT) {
    return 'font-medium';
  }
  return 'text-muted-foreground';
}

function nameOf(wish: string) {
  return wish;
}

export default function Questionnaire04() {
  const [wishes, setWishes] = useState(WISHES);
  const [isSent, setIsSent] = useState(false);
  const topThree = wishes.slice(0, KEPT).join(', ');

  function reorder(next: string[]) {
    setWishes(next);
    setIsSent(false);
  }

  function wishRow(wish: string) {
    const place = wishes.indexOf(wish);

    return (
      <div className='flex h-11 min-w-0 flex-1 items-center gap-3 pe-3'>
        <span className={cn(NUMBER, placeClassOf(place))}>{place + 1}</span>
        <span
          className={cn(
            'min-w-0 flex-1 truncate text-[13px]',
            textClassOf(place)
          )}
        >
          {wish}
        </span>
        <span className='text-muted-foreground text-xs'>{PLACES[place]}</span>
      </div>
    );
  }

  return (
    <section
      aria-label='Put the wishes in order'
      className={cn(CARD, 'max-w-md gap-4 p-5')}
    >
      <div className='flex flex-col gap-1'>
        <h3 className='text-base font-semibold text-balance'>
          What should we do first?
        </h3>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          Drag the lines, or focus a handle and use the arrow keys. Only the
          first three count.
        </p>
      </div>
      <Sortable
        items={wishes}
        aria-label='Wishes in order'
        hasHandle
        onReorder={reorder}
        getKey={nameOf}
        getLabel={nameOf}
        renderItem={wishRow}
      />
      <div className='flex items-center gap-2'>
        <p
          role='status'
          className='text-muted-foreground min-w-0 flex-1 text-xs text-pretty'
        >
          {`Your top three: ${topThree}.`}
        </p>
        {isSent && (
          <p className='text-success-foreground flex h-9 items-center gap-1.5 text-[13px]'>
            <CheckIcon className='size-4' />
            Sent
          </p>
        )}
        {!isSent && (
          <Button onClick={() => setIsSent(true)}>Send my order</Button>
        )}
      </div>
    </section>
  );
}
