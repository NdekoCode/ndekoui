'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  TimePicker,
  timeTextOf,
  type HourCycle,
} from '@/registry/ndeko/ui/time-picker';

type Person = {
  name: string;
  city: string;
  offset: number;
};

type Comfort = 'working' | 'early' | 'asleep';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-xl flex-col gap-5 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const HOUR_CELL =
  'h-5 min-w-0 flex-1 rounded-xs transition-colors duration-150';

const PICKED = 'outline-foreground outline-2 outline-offset-1';

const HOUR = 60;

const DAY = 24 * HOUR;

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

const FIRST_TIME = 15 * HOUR;

const WORK = { start: 9 * HOUR, end: 18 * HOUR };

const AWAKE = { start: 7 * HOUR, end: 22 * HOUR };

const PEOPLE: Person[] = [
  { name: 'Anouk Verel', city: 'Brussels', offset: 0 },
  { name: 'Chidi Amara', city: 'Lagos', offset: -60 },
  { name: 'Mei Tanabe', city: 'Osaka', offset: 420 },
  { name: 'Rosa Quintal', city: 'Sao Paulo', offset: -300 },
];

const CYCLES: Segment<HourCycle>[] = [
  { value: 'twenty-four', label: '24 hours' },
  { value: 'twelve', label: '12 hours' },
];

const COMFORT_LABEL = {
  working: 'At work',
  early: 'Outside work',
  asleep: 'Asleep',
} as const;

const COMFORT_VARIANT = {
  working: 'success',
  early: 'warning',
  asleep: 'destructive',
} as const;

const HOUR_TONE = {
  working: 'bg-success/45',
  early: 'bg-warning/30',
  asleep: 'bg-foreground/[0.07]',
} as const;

function localOf(time: number, { offset }: Person) {
  return (time + offset + DAY) % DAY;
}

function dayNoteOf(time: number, { offset }: Person) {
  const shifted = time + offset;
  if (shifted < 0) {
    return 'the day before';
  }
  if (shifted >= DAY) {
    return 'the next day';
  }
  return 'same day';
}

function isDuring(local: number, span: typeof WORK) {
  return local >= span.start && local < span.end;
}

function comfortOf(local: number): Comfort {
  if (isDuring(local, WORK)) {
    return 'working';
  }
  if (isDuring(local, AWAKE)) {
    return 'early';
  }
  return 'asleep';
}

function hourToneOf(hour: number, person: Person) {
  const local = localOf(hour * HOUR, person);
  return HOUR_TONE[comfortOf(local)];
}

function summaryOf(time: number) {
  const locals = PEOPLE.map((person) => localOf(time, person));
  const asleep = locals.filter((local) => comfortOf(local) === 'asleep').length;
  if (asleep === 0) {
    return 'Everybody is awake at this time.';
  }
  if (asleep === 1) {
    return '1 person would be asleep.';
  }
  return `${asleep} people would be asleep.`;
}

type PersonRowProps = {
  person: Person;
  time: number;
  cycle: HourCycle;
};

function PersonRow({ person, time, cycle }: PersonRowProps) {
  const local = localOf(time, person);
  const comfort = comfortOf(local);
  const pickedHour = Math.floor(time / HOUR);
  return (
    <li className='flex flex-col gap-2'>
      <div className='flex items-center gap-2.5'>
        <Avatar seed={person.name} className='size-7 shrink-0' />
        <div className='min-w-0 flex-1'>
          <p className='truncate text-[13px] font-medium'>{person.name}</p>
          <p className='text-muted-foreground truncate text-xs'>
            {`${person.city}, ${dayNoteOf(time, person)}`}
          </p>
        </div>
        <Badge variant={COMFORT_VARIANT[comfort]}>
          {COMFORT_LABEL[comfort]}
        </Badge>
        <span className='w-16 text-right text-[13px] font-medium tabular-nums'>
          {timeTextOf(local, cycle)}
        </span>
      </div>
      <div aria-hidden='true' className='flex gap-0.5'>
        {HOURS.map((hour) => (
          <span
            key={hour}
            className={cn(
              HOUR_CELL,
              hourToneOf(hour, person),
              hour === pickedHour && PICKED
            )}
          />
        ))}
      </div>
    </li>
  );
}

export default function TimePicker04() {
  const [time, setTime] = useState<number | null>(FIRST_TIME);
  const [cycle, setCycle] = useState<HourCycle>('twenty-four');
  const current = time ?? FIRST_TIME;

  return (
    <section aria-label='Meeting across time zones' className={CARD}>
      <div className='flex flex-wrap items-end justify-between gap-3'>
        <TimePicker
          className='w-44'
          label='Meeting time in Brussels'
          value={time}
          hourCycle={cycle}
          minuteStep={15}
          onValueChange={setTime}
        />
        <Segments
          label='Clock'
          value={cycle}
          segments={CYCLES}
          onValueChange={setCycle}
        />
      </div>
      <ul className='flex flex-col gap-4'>
        {PEOPLE.map((person) => (
          <PersonRow
            key={person.name}
            person={person}
            time={current}
            cycle={cycle}
          />
        ))}
      </ul>
      <p aria-live='polite' className='text-muted-foreground text-xs'>
        {summaryOf(current)}
      </p>
    </section>
  );
}
