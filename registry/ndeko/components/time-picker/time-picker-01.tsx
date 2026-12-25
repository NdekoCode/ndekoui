'use client';

import { useState } from 'react';

import { Button } from '@/registry/ndeko/ui/button';
import { Switch } from '@/registry/ndeko/ui/switch';
import { TimePicker } from '@/registry/ndeko/ui/time-picker';

type Opening = {
  isOpen: boolean;
  from: number | null;
  to: number | null;
};

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-xl flex-col gap-3 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const ROW =
  'grid min-h-14 grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[7rem_2.5rem_1fr]';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const HOUR = 60;

const WEEKDAY: Opening = { isOpen: true, from: 9 * HOUR, to: 18 * HOUR };

const CLOSED: Opening = { isOpen: false, from: 10 * HOUR, to: 16 * HOUR };

const FIRST_WEEK = [
  CLOSED,
  WEEKDAY,
  WEEKDAY,
  WEEKDAY,
  WEEKDAY,
  WEEKDAY,
  CLOSED,
];

function errorOf({ from, to }: Opening) {
  if (from === null || to === null) {
    return undefined;
  }
  if (to <= from) {
    return 'Closes before it opens';
  }
  return undefined;
}

function minutesOf(opening: Opening) {
  const isWrong = errorOf(opening) !== undefined;
  if (!opening.isOpen || isWrong) {
    return 0;
  }
  const from = opening.from ?? 0;
  const to = opening.to ?? from;
  return to - from;
}

function totalTextOf(week: Opening[]) {
  let minutes = 0;
  for (const opening of week) {
    minutes += minutesOf(opening);
  }
  const hours = Math.floor(minutes / HOUR);
  const rest = minutes % HOUR;
  if (rest === 0) {
    return `Open ${hours} hours a week`;
  }
  return `Open ${hours} h ${rest} a week`;
}

function isWrongDay(opening: Opening) {
  return opening.isOpen && errorOf(opening) !== undefined;
}

function isSameOpening(first: Opening, second: Opening) {
  const hasSameState = first.isOpen === second.isOpen;
  const hasSameStart = first.from === second.from;
  const hasSameEnd = first.to === second.to;
  return hasSameState && hasSameStart && hasSameEnd;
}

function withFirstOpenCopied(week: Opening[]) {
  const model = week.find((opening) => opening.isOpen);
  if (!model) {
    return week;
  }
  return week.map((opening) => {
    if (opening.isOpen) {
      return model;
    }
    return opening;
  });
}

export default function TimePicker01() {
  const [week, setWeek] = useState(FIRST_WEEK);
  const [saved, setSaved] = useState(FIRST_WEEK);
  const isSaved = week.every((day, index) => isSameOpening(day, saved[index]));
  const hasProblem = week.some(isWrongDay);
  const isBlocked = isSaved || hasProblem;

  const edit = (edited: number, change: Partial<Opening>) => {
    setWeek((current) =>
      current.map((opening, index) => {
        if (index !== edited) {
          return opening;
        }
        return { ...opening, ...change };
      })
    );
  };

  return (
    <section aria-label='Opening hours' className={CARD}>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <div>
          <h3 className='text-sm font-medium'>Opening hours</h3>
          <p
            aria-live='polite'
            className='text-muted-foreground text-xs tabular-nums'
          >
            {totalTextOf(week)}
          </p>
        </div>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setWeek(withFirstOpenCopied)}
        >
          Same hours every open day
        </Button>
      </div>
      <div className='flex flex-col'>
        {week.map((opening, index) => (
          <div key={DAYS[index]} className={ROW}>
            <span className='text-[13px] font-medium'>{DAYS[index]}</span>
            <Switch
              aria-label={`Open on ${DAYS[index]}`}
              checked={opening.isOpen}
              onCheckedChange={(isOpen) => edit(index, { isOpen })}
            />
            {opening.isOpen && (
              <div className='col-span-2 grid grid-cols-2 gap-2 pb-2 transition-opacity duration-200 sm:col-span-1 starting:opacity-0'>
                <TimePicker
                  label='Opens'
                  value={opening.from}
                  hourCycle='twenty-four'
                  minuteStep={15}
                  onValueChange={(from) => edit(index, { from })}
                />
                <TimePicker
                  label='Closes'
                  value={opening.to}
                  hourCycle='twenty-four'
                  minuteStep={15}
                  error={errorOf(opening)}
                  onValueChange={(to) => edit(index, { to })}
                />
              </div>
            )}
            {!opening.isOpen && (
              <p className='text-muted-foreground col-span-2 text-xs max-sm:pb-4 sm:col-span-1'>
                Closed
              </p>
            )}
          </div>
        ))}
      </div>
      <div className='flex justify-end gap-2'>
        <Button
          variant='ghost'
          disabled={isSaved}
          onClick={() => setWeek(saved)}
        >
          Discard
        </Button>
        <Button disabled={isBlocked} onClick={() => setSaved(week)}>
          Save the hours
        </Button>
      </div>
    </section>
  );
}
