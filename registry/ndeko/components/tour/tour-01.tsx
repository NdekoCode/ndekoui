'use client';

import { useId, useState, type KeyboardEvent } from 'react';

import {
  PackageIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  ShoppingBagIcon,
  UsersIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

const STOPS = [
  {
    title: 'Everything has a place',
    text: 'Orders, stock and customers live in this menu. It stays here on every page.',
    place: 'sm:top-16 sm:left-44',
  },
  {
    title: 'Find anything',
    text: 'Type a name, an order number or a town. Results come from every page at once.',
    place: 'sm:top-16 sm:left-44',
  },
  {
    title: 'Start an order',
    text: 'Two minutes are enough: pick the customer, add the loaves, choose the day.',
    place: 'sm:top-28 sm:right-4',
  },
  {
    title: 'Follow the day',
    text: 'Each line moves on by itself when the oven, the shelf or the van reports back.',
    place: 'sm:bottom-4 sm:left-4',
  },
];

const LAST_STOP = STOPS.length - 1;

const MENU = [
  { name: 'Orders', icon: ShoppingBagIcon },
  { name: 'Stock', icon: PackageIcon },
  { name: 'Customers', icon: UsersIcon },
  { name: 'Settings', icon: SettingsIcon },
];

const LINES = [
  { customer: 'Harbor Row Hotel', state: 'In the oven' },
  { customer: 'Pinecrest School', state: 'Packed' },
  { customer: 'Saltmarsh Market', state: 'On the road' },
  { customer: 'Lock House', state: 'Waiting' },
];

const FRAME =
  'bg-card hairline-ring ring-border relative h-[34rem] w-full min-w-0 max-w-3xl overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:h-[28rem]';

const VEIL =
  'bg-foreground/35 dark:bg-background/75 absolute inset-0 z-10 transition-opacity duration-200 starting:opacity-0';

const PART =
  'data-lit:bg-card data-lit:ring-primary rounded-lg transition-shadow duration-200 data-lit:relative data-lit:z-20 data-lit:ring-2';

const CARD =
  'surface-raised absolute inset-x-3 bottom-3 z-30 flex flex-col gap-3 rounded-xl p-4 outline-none transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-2 starting:opacity-0 motion-reduce:transition-opacity sm:inset-x-auto sm:w-72';

const FREE_BOTTOM = 'sm:bottom-auto';

const STEP_DOT =
  'bg-foreground/15 data-lit:bg-primary block size-1.5 rounded-full transition-colors duration-200';

type Tour = { stop: number | null; wasFinished: boolean };

const STARTED: Tour = { stop: 0, wasFinished: false };

const LEFT: Tour = { stop: null, wasFinished: false };

const FINISHED: Tour = { stop: null, wasFinished: true };

function nextOf(stop: number): Tour {
  if (stop === LAST_STOP) {
    return FINISHED;
  }
  return { stop: stop + 1, wasFinished: false };
}

function previousOf(stop: number): Tour {
  return { stop: Math.max(stop - 1, 0), wasFinished: false };
}

function pressedOf(stop: number, key: string) {
  switch (key) {
    case 'ArrowRight':
      return nextOf(stop);
    case 'ArrowLeft':
      return previousOf(stop);
    case 'Escape':
      return LEFT;
    default:
      return null;
  }
}

function messageOf(wasFinished: boolean) {
  if (wasFinished) {
    return 'You have seen it all';
  }
  return 'A tour of four stops, about a minute';
}

function presentIf(isPresent: boolean) {
  if (isPresent) {
    return '';
  }
  return undefined;
}

type StopCardProps = {
  id: string;
  stop: number;
  onMove: (tour: Tour) => void;
};

function StopCard({ id, stop, onMove }: StopCardProps) {
  const { title, text, place } = STOPS[stop];
  const isLast = stop === LAST_STOP;

  return (
    <div
      id={id}
      tabIndex={-1}
      role='dialog'
      aria-label={title}
      className={cn(CARD, !isLast && FREE_BOTTOM, place)}
    >
      <div className='flex flex-col gap-1'>
        <h3 className='text-sm font-semibold'>{title}</h3>
        <p className='text-muted-foreground text-[13px] text-pretty'>{text}</p>
      </div>
      <div className='flex items-center gap-1'>
        <span
          className='flex items-center gap-1'
          role='img'
          aria-label={`${stop + 1} of ${STOPS.length}`}
        >
          {STOPS.map((other, index) => (
            <span
              key={other.title}
              data-lit={presentIf(index === stop)}
              className={STEP_DOT}
            />
          ))}
        </span>
        <Button
          variant='ghost'
          size='sm'
          className='ml-auto'
          onClick={() => onMove(LEFT)}
        >
          Skip
        </Button>
        {stop > 0 && (
          <Button
            variant='outline'
            size='sm'
            onClick={() => onMove(previousOf(stop))}
          >
            Back
          </Button>
        )}
        <Button size='sm' onClick={() => onMove(nextOf(stop))}>
          {isLast ? 'Finish' : 'Next'}
        </Button>
      </div>
    </div>
  );
}

export default function Tour01() {
  const base = useId();
  const [tour, setTour] = useState(STARTED);
  const { stop, wasFinished } = tour;
  const cardId = `${base}-card`;
  const startId = `${base}-start`;

  function moveTo(next: Tour) {
    setTour(next);
    if (next.stop === null) {
      focusOn(startId);
      return;
    }
    focusOn(cardId);
  }

  function pressKey(event: KeyboardEvent) {
    if (stop === null) {
      return;
    }
    const next = pressedOf(stop, event.key);
    if (!next) {
      return;
    }
    event.preventDefault();
    moveTo(next);
  }

  return (
    <div className='flex w-full max-w-3xl flex-col gap-3' onKeyDown={pressKey}>
      <div role='group' aria-label='Bakery desk' className={FRAME}>
        <div className='grid h-full grid-cols-1 grid-rows-[auto_1fr] sm:grid-cols-[10rem_1fr] sm:grid-rows-1'>
          <aside className='border-border sm:hairline-r min-w-0 p-2 pb-0 sm:pb-2'>
            <ul
              data-lit={presentIf(stop === 0)}
              className={cn(
                PART,
                'flex flex-wrap gap-0.5 p-1 sm:flex-col sm:flex-nowrap'
              )}
            >
              {MENU.map(({ name, icon: Icon }) => (
                <li
                  key={name}
                  className='text-muted-foreground flex h-8 shrink-0 items-center gap-2 rounded-md px-1.5 text-[13px] sm:px-2 [&_svg]:size-4'
                >
                  <Icon />
                  {name}
                </li>
              ))}
            </ul>
          </aside>
          <div className='flex min-w-0 flex-col gap-4 p-3'>
            <div className='flex items-center gap-2'>
              <div
                data-lit={presentIf(stop === 1)}
                className={cn(PART, 'min-w-0 flex-1 p-1')}
              >
                <div className='bg-foreground/[0.04] text-muted-foreground flex h-8 items-center gap-2 rounded-md px-2.5 text-[13px]'>
                  <SearchIcon className='size-4' />
                  Search
                </div>
              </div>
              <Avatar seed='Ines Varga' className='size-7' />
            </div>
            <div className='flex items-center justify-between px-1'>
              <p className='text-base font-semibold'>Today</p>
              <div data-lit={presentIf(stop === 2)} className={cn(PART, 'p-1')}>
                <span className='bg-primary text-primary-foreground flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium'>
                  <PlusIcon className='size-4' />
                  New order
                </span>
              </div>
            </div>
            <ul
              data-lit={presentIf(stop === LAST_STOP)}
              className={cn(PART, 'flex flex-col p-1')}
            >
              {LINES.map(({ customer, state }) => (
                <li
                  key={customer}
                  className='hairline-b border-border flex h-10 items-center justify-between gap-2 px-2 text-[13px] last:border-b-0'
                >
                  <span className='truncate'>{customer}</span>
                  <span className='text-muted-foreground shrink-0 text-xs'>
                    {state}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {stop !== null && (
          <>
            <div aria-hidden='true' className={VEIL} />
            <StopCard key={stop} id={cardId} stop={stop} onMove={moveTo} />
          </>
        )}
      </div>
      <div className='flex min-h-9 items-center justify-between gap-3'>
        <p role='status' className='text-muted-foreground text-[13px]'>
          {messageOf(wasFinished)}
        </p>
        <Button
          id={startId}
          variant='outline'
          disabled={stop !== null}
          onClick={() => moveTo(STARTED)}
        >
          Take the tour
        </Button>
      </div>
    </div>
  );
}
