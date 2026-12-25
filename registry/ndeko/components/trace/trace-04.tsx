'use client';

import { useId, useState } from 'react';

import { TriangleAlertIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { focusOn } from '@/registry/ndeko/ui/page-moves';

import { CARD, tabStopOf } from './_parts/looks';

type Trouble = {
  day: number;
  minutes: number;
  text: string;
};

type Service = {
  name: string;
  text: string;
  troubles: Trouble[];
};

const DAY_COUNT = 60;

const TODAY = DAY_COUNT - 1;

const DAYS = Array.from({ length: DAY_COUNT }, (_, day) => day);

const NARROW_START = DAY_COUNT / 2;

const SERVICES: Service[] = [
  {
    name: 'Online shop',
    text: 'Orders and accounts',
    troubles: [
      { day: 14, minutes: 22, text: 'Slow pages after a busy newsletter' },
      { day: 47, minutes: 130, text: 'New orders were refused' },
    ],
  },
  {
    name: 'Payments',
    text: 'Cards and transfers',
    troubles: [{ day: 47, minutes: 96, text: 'The bank did not answer' }],
  },
  {
    name: 'Van tracking',
    text: 'The map and the messages',
    troubles: [
      { day: 5, minutes: 40, text: 'Positions arrived late' },
      { day: 30, minutes: 15, text: 'Positions arrived late' },
      { day: 59, minutes: 25, text: 'The map shows the last known place' },
    ],
  },
  { name: 'Receipts', text: 'Letters by mail', troubles: [] },
];

const LONG_MINUTES = 60;

const DAY_BAR =
  'focus-visible:ring-ring/50 h-8 min-w-0 flex-1 cursor-pointer rounded-xs outline-none transition-[opacity,scale] duration-150 hover:scale-y-110 focus-visible:ring-[3px] motion-reduce:transition-none';

function troubleOn(service: Service, day: number) {
  return service.troubles.find((trouble) => trouble.day === day);
}

function dayClassOf(service: Service, day: number) {
  const trouble = troubleOn(service, day);
  if (!trouble) {
    return 'bg-success/70';
  }
  if (trouble.minutes < LONG_MINUTES) {
    return 'bg-warning';
  }
  return 'bg-destructive';
}

function dayTextOf(day: number) {
  const ago = TODAY - day;
  if (ago === 0) {
    return 'Today';
  }
  if (ago === 1) {
    return 'Yesterday';
  }
  return `${ago} days ago`;
}

function troubleTextOf(service: Service, day: number) {
  const trouble = troubleOn(service, day);
  if (!trouble) {
    return 'Nothing to report';
  }
  return `${trouble.text}, ${trouble.minutes} minutes`;
}

function uptimeTextOf(service: Service) {
  const whole = DAY_COUNT * 24 * 60;
  let left = whole;
  for (const trouble of service.troubles) {
    left -= trouble.minutes;
  }
  const share = (left * 100) / whole;
  return `${share.toFixed(2)}%`;
}

function headlineOf(services: Service[]) {
  const affected = services.filter((service) => troubleOn(service, TODAY));
  if (affected.length === 0) {
    return 'Everything works';
  }
  return `${countOf(affected.length, 'service')} running with a problem`;
}

function movedDayOf(day: number, key: string) {
  switch (key) {
    case 'ArrowLeft':
      return Math.max(day - 1, 0);
    case 'ArrowRight':
      return Math.min(day + 1, TODAY);
    case 'Home':
      return 0;
    case 'End':
      return TODAY;
    default:
      return null;
  }
}

function dayIdOf(base: string, day: number) {
  return `${base}-${day}`;
}

function ServiceRow({ service }: { service: Service }) {
  const [day, setDay] = useState(TODAY);
  const base = useId();

  const pressKey = (event: React.KeyboardEvent) => {
    const next = movedDayOf(day, event.key);
    if (next === null) {
      return;
    }
    event.preventDefault();
    if (next === 0) {
      // NOTE: day 0 is hidden on a narrow screen and cannot take the focus, so the first visible day takes it before.
      focusOn(dayIdOf(base, NARROW_START));
    }
    focusOn(dayIdOf(base, next));
  };

  return (
    <li className='hairline-b border-border flex flex-col gap-2 px-4 py-4 last:border-b-0'>
      <div className='flex items-baseline justify-between gap-3'>
        <div className='flex min-w-0 flex-col'>
          <h4 className='text-[13px] font-medium'>{service.name}</h4>
          <p className='text-muted-foreground text-xs'>{service.text}</p>
        </div>
        <p className='text-muted-foreground shrink-0 text-xs tabular-nums'>
          {uptimeTextOf(service)}
        </p>
      </div>
      <div
        role='group'
        aria-label={`${service.name}, last 60 days`}
        className='flex gap-0.5 sm:gap-[3px]'
        onKeyDown={pressKey}
        onPointerLeave={() => setDay(TODAY)}
      >
        {DAYS.map((index) => (
          <button
            key={index}
            type='button'
            id={dayIdOf(base, index)}
            tabIndex={tabStopOf(day === index)}
            aria-label={`${dayTextOf(index)}: ${troubleTextOf(service, index)}`}
            className={cn(
              DAY_BAR,
              dayClassOf(service, index),
              index < NARROW_START && 'max-sm:hidden'
            )}
            onPointerEnter={() => setDay(index)}
            onFocus={() => setDay(index)}
            onClick={() => setDay(index)}
          />
        ))}
      </div>
      <p className='flex items-baseline gap-2 text-xs'>
        <span className='font-medium tabular-nums'>{dayTextOf(day)}</span>
        <span className='text-muted-foreground min-w-0 truncate'>
          {troubleTextOf(service, day)}
        </span>
      </p>
    </li>
  );
}

export default function Trace04() {
  return (
    <section
      aria-label='Status of the services'
      className='flex w-full max-w-3xl flex-col gap-4'
    >
      <div className='flex items-center gap-3'>
        <span className='bg-warning/15 text-warning-foreground flex size-10 shrink-0 items-center justify-center rounded-full'>
          <TriangleAlertIcon className='size-5' />
        </span>
        <div className='flex flex-col'>
          <h3 className='text-lg font-semibold'>{headlineOf(SERVICES)}</h3>
          <p className='text-muted-foreground text-xs'>
            The last 60 days, illustrative figures
            <span className='sm:hidden'>. The bars show the last 30.</span>
          </p>
        </div>
      </div>
      <ul className={CARD}>
        {SERVICES.map((service) => (
          <ServiceRow key={service.name} service={service} />
        ))}
      </ul>
      <ul
        aria-label='Colours'
        className='text-muted-foreground flex flex-wrap gap-4 text-xs'
      >
        <li className='flex items-center gap-1.5'>
          <span className='bg-success/70 size-2.5 rounded-xs' />
          Nothing to report
        </li>
        <li className='flex items-center gap-1.5'>
          <span className='bg-warning size-2.5 rounded-xs' />
          Under an hour
        </li>
        <li className='flex items-center gap-1.5'>
          <span className='bg-destructive size-2.5 rounded-xs' />
          An hour or more
        </li>
      </ul>
    </section>
  );
}
