'use client';

import { useState } from 'react';

import { AlarmClockIcon, PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { TimePicker, timeTextOf } from '@/registry/ndeko/ui/time-picker';

type Dose = {
  id: number;
  time: number | null;
};

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const DOT =
  'bg-primary absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left,scale] duration-200 ease-(--ease-out-strong) starting:scale-0 motion-reduce:transition-none';

const HOUR = 60;

const NOW = 13 * HOUR + 20;

const DAY = 24 * HOUR;

const FIRST_DOSES: Dose[] = [
  { id: 1, time: 8 * HOUR },
  { id: 2, time: 14 * HOUR },
  { id: 3, time: 21 * HOUR + 30 },
];

const MOST = 6;

const CLOSE_GAP = 180;

function withOneMore(doses: Dose[]): Dose[] {
  const ids = doses.map((dose) => dose.id);
  const highest = Math.max(0, ...ids);
  return [...doses, { id: highest + 1, time: null }];
}

function timesOf(doses: Dose[]) {
  const times = doses.map((dose) => dose.time);
  const known = times.filter((time) => time !== null);
  return known.sort((first, second) => first - second);
}

function nextTextOf(doses: Dose[]) {
  const times = timesOf(doses);
  if (times.length === 0) {
    return 'No reminder is set.';
  }
  const next = times.find((time) => time > NOW);
  if (next === undefined) {
    return `Next one tomorrow at ${timeTextOf(times[0], 'twelve')}.`;
  }
  const wait = next - NOW;
  const hours = Math.floor(wait / HOUR);
  const minutes = wait % HOUR;
  return `Next one in ${hours} h ${minutes}.`;
}

function warningOf(doses: Dose[], { id, time }: Dose) {
  if (time === null) {
    return undefined;
  }
  const others = doses.filter((dose) => dose.id !== id);
  const times = others.map((dose) => dose.time);
  const known = times.filter((other) => other !== null);
  const near = known.find((other) => Math.abs(other - time) < CLOSE_GAP);
  if (near === undefined) {
    return undefined;
  }
  return `Less than 3 hours from ${timeTextOf(near, 'twelve')}`;
}

function placeOf(time: number) {
  const share = (time / DAY) * 100;
  return { left: `${share.toFixed(2)}%` };
}

export default function TimePicker03() {
  const [doses, setDoses] = useState(FIRST_DOSES);
  const isFull = doses.length >= MOST;
  const isEmpty = doses.length === 0;

  const setTime = (id: number, time: number | null) => {
    setDoses((current) =>
      current.map((dose) => {
        if (dose.id !== id) {
          return dose;
        }
        return { id, time };
      })
    );
  };

  const remove = (id: number) => {
    setDoses((current) => current.filter((dose) => dose.id !== id));
  };

  return (
    <section aria-label='Medicine reminders' className={CARD}>
      <div>
        <h3 className='text-sm font-medium'>Eye drops, left eye</h3>
        <p
          aria-live='polite'
          className='text-muted-foreground text-xs tabular-nums'
        >
          {`It is ${timeTextOf(NOW, 'twelve')}. ${nextTextOf(doses)}`}
        </p>
      </div>
      <div
        aria-hidden='true'
        className='bg-foreground/[0.06] relative mx-1 h-1 rounded-full'
      >
        <span
          className='bg-foreground/50 absolute -inset-y-1.5 w-px'
          style={placeOf(NOW)}
        />
        {doses.map(
          ({ id, time }) =>
            time !== null && (
              <span key={id} className={DOT} style={placeOf(time)} />
            )
        )}
      </div>
      {isEmpty && (
        <EmptyState
          title='No reminder left'
          description='Add a time and the phone rings then.'
          icon={<AlarmClockIcon />}
        />
      )}
      <ul className='flex flex-col gap-3'>
        {doses.map((dose) => (
          <li
            key={dose.id}
            className='flex items-end gap-2 transition-opacity duration-200 starting:opacity-0'
          >
            <TimePicker
              className='min-w-0 flex-1'
              label='Reminder'
              value={dose.time}
              hourCycle='twelve'
              description={warningOf(doses, dose)}
              onValueChange={(next) => setTime(dose.id, next)}
            />
            <Button
              variant='ghost'
              size='icon'
              className='mt-6 shrink-0 self-start'
              aria-label='Remove this reminder'
              onClick={() => remove(dose.id)}
            >
              <XIcon />
            </Button>
          </li>
        ))}
      </ul>
      <Button
        variant='outline'
        disabled={isFull}
        onClick={() => setDoses(withOneMore)}
      >
        <PlusIcon />
        Add a reminder
      </Button>
    </section>
  );
}
