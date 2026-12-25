'use client';

import { useState, type SyntheticEvent } from 'react';

import { MapPinIcon, PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';
import { Sortable } from '@/registry/ndeko/ui/sortable';

const CARD =
  'bg-card hairline-ring ring-border grid w-full min-w-0 max-w-3xl gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] md:grid-cols-[1fr_14rem]';

const MAP = 'bg-foreground/[0.03] h-56 w-full rounded-lg md:h-full';

const LONGEST_NAME = 40;

type Stop = { id: number; name: string; x: number; y: number };

const FIRST_STOPS: readonly Stop[] = [
  stopOf(1, 'Depot, Mill Road'),
  stopOf(5, 'Flower market'),
  stopOf(3, 'Hotel Aurel'),
  stopOf(4, 'Saint Ivo church'),
];

function stopOf(id: number, name: string): Stop {
  const spread = (id * 53) % 160;
  const drop = (id * 37) % 140;
  return { id, name, x: 20 + spread, y: 30 + drop };
}

function nextIdOf(stops: readonly Stop[]) {
  const ids = stops.map((stop) => stop.id);
  return Math.max(0, ...ids) + 1;
}

function distanceBetween(first: Stop, second: Stop) {
  const across = first.x - second.x;
  const down = first.y - second.y;
  return Math.hypot(across, down) / 10;
}

function distanceOf(stops: readonly Stop[]) {
  let distance = 0;
  for (let index = 1; index < stops.length; index += 1) {
    distance += distanceBetween(stops[index - 1], stops[index]);
  }
  return distance;
}

function nearestOf(from: Stop, stops: readonly Stop[]) {
  let nearest = stops[0];
  for (const stop of stops) {
    const isCloser =
      distanceBetween(from, stop) < distanceBetween(from, nearest);
    if (isCloser) {
      nearest = stop;
    }
  }
  return nearest;
}

function shorterOrderOf(stops: readonly Stop[]) {
  const order = stops.slice(0, 1);
  let left = stops.slice(1);
  while (left.length > 0) {
    const next = nearestOf(order[order.length - 1], left);
    order.push(next);
    left = left.filter((stop) => stop !== next);
  }
  return order;
}

function pathOf(stops: readonly Stop[]) {
  const points = stops.map((stop) => `${stop.x},${stop.y}`);
  return points.join(' ');
}

function summaryOf(stops: readonly Stop[]) {
  const distance = distanceOf(stops).toFixed(1);
  return `${countOf(stops.length, 'stop')}, ${distance} km`;
}

type RoundMapProps = { stops: readonly Stop[]; summary: string };

function RoundMap({ stops, summary }: RoundMapProps) {
  return (
    <svg
      viewBox='0 0 200 200'
      role='img'
      aria-label={`Path of the round, ${summary}`}
      className={MAP}
    >
      <polyline
        points={pathOf(stops)}
        fill='none'
        stroke='var(--primary)'
        strokeWidth='2'
        strokeLinejoin='round'
        strokeDasharray='4 4'
      />
      {stops.map((stop, index) => (
        <g key={stop.id}>
          <circle
            cx={stop.x}
            cy={stop.y}
            r='9'
            fill='var(--card)'
            stroke='var(--primary)'
            strokeWidth='1.5'
          />
          <text
            x={stop.x}
            y={stop.y + 3}
            textAnchor='middle'
            fontSize='9'
            fill='var(--foreground)'
          >
            {index + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Sortable04() {
  const [stops, setStops] = useState(FIRST_STOPS);
  const [draft, setDraft] = useState('');
  const name = draft.trim();
  const shorter = shorterOrderOf(stops);
  const isShortest = shorter.every((stop, index) => stop === stops[index]);
  const summary = summaryOf(stops);

  function add(event: SyntheticEvent) {
    event.preventDefault();
    if (!name) {
      return;
    }
    setStops([...stops, stopOf(nextIdOf(stops), name)]);
    setDraft('');
  }

  function remove(id: number) {
    setStops(stops.filter((stop) => stop.id !== id));
  }

  return (
    <section aria-label='Delivery round' className={CARD}>
      <div className='flex min-w-0 flex-col gap-3'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h3 className='text-sm font-medium'>Saturday round</h3>
            <p
              aria-live='polite'
              className='text-muted-foreground text-xs tabular-nums'
            >
              {summary}
            </p>
          </div>
          <Button
            variant='outline'
            size='sm'
            disabled={isShortest}
            onClick={() => setStops(shorter)}
          >
            Shorten the round
          </Button>
        </div>
        <Sortable
          items={stops}
          aria-label='Stops, in order'
          hasHandle
          className='gap-1.5'
          itemClassName='bg-background shadow-none'
          onReorder={setStops}
          getKey={(stop) => String(stop.id)}
          getLabel={(stop) => stop.name}
          renderItem={(stop) => (
            <div className='flex h-10 min-w-0 flex-1 items-center gap-2 pe-1.5'>
              <MapPinIcon className='text-muted-foreground size-4 shrink-0' />
              <span className='min-w-0 flex-1 truncate text-[13px]'>
                {stop.name}
              </span>
              <Button
                variant='ghost'
                size='icon-sm'
                disabled={stops.length === 1}
                aria-label={`Remove ${stop.name}`}
                onClick={() => remove(stop.id)}
              >
                <XIcon />
              </Button>
            </div>
          )}
        />
        <form className='flex gap-2' onSubmit={add}>
          <Input
            className='flex-1'
            aria-label='New stop'
            placeholder='Add a stop'
            maxLength={LONGEST_NAME}
            value={draft}
            onValueChange={setDraft}
          />
          <Button type='submit' variant='outline' disabled={!name}>
            <PlusIcon />
            Add
          </Button>
        </form>
      </div>
      <RoundMap stops={stops} summary={summary} />
    </section>
  );
}
