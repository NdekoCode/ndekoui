'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { TimePicker, timeTextOf } from '@/registry/ndeko/ui/time-picker';

type Booking = {
  name: string;
  from: number;
  to: number;
};

type Length = '30' | '60' | '90' | '120';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-lg flex-col gap-5 rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const TRACK = 'bg-foreground/[0.04] relative h-14 overflow-hidden rounded-lg';

const BLOCK =
  'absolute inset-y-1 flex items-center overflow-hidden rounded-md text-xs font-medium max-sm:justify-center sm:px-2 transition-[left,width,background-color] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const HOUR = 60;

const DAY_START = 8 * HOUR;

const DAY_END = 20 * HOUR;

const START_STEP = 15;

const MARKS = [8, 11, 14, 17, 20];

const BOOKINGS: Booking[] = [
  { name: 'Choir', from: 9 * HOUR, to: 11 * HOUR },
  { name: 'Pottery', from: 13 * HOUR, to: 15 * HOUR },
  { name: 'Board', from: 18 * HOUR, to: 20 * HOUR },
];

const LENGTHS: Segment<Length>[] = [
  { value: '30', label: '30 min' },
  { value: '60', label: '1 hour' },
  { value: '90', label: '1 h 30' },
  { value: '120', label: '2 hours' },
];

function clashOf(from: number, to: number) {
  return BOOKINGS.find((booking) => from < booking.to && to > booking.from);
}

function problemOf(from: number, to: number) {
  if (to > DAY_END) {
    return 'The hall closes at 20:00.';
  }
  const booking = clashOf(from, to);
  if (!booking) {
    return null;
  }
  const until = timeTextOf(booking.to, 'twenty-four');
  return `${booking.name} has the hall until ${until}.`;
}

function nextFreeOf(length: number) {
  for (let start = DAY_START; start < DAY_END; start += START_STEP) {
    const problem = problemOf(start, start + length);
    if (problem === null) {
      return start;
    }
  }
  return null;
}

function blockStyleOf(from: number, to: number) {
  const whole = DAY_END - DAY_START;
  const left = ((from - DAY_START) / whole) * 100;
  const width = ((to - from) / whole) * 100;
  return { left: `${left.toFixed(2)}%`, width: `${width.toFixed(2)}%` };
}

function toneOf(hasProblem: boolean) {
  if (hasProblem) {
    return 'bg-[color-mix(in_oklab,var(--destructive)_14%,var(--card))] text-destructive-ink';
  }
  return 'bg-primary text-primary-foreground';
}

function spanTextOf(from: number, to: number) {
  const start = timeTextOf(from, 'twenty-four');
  const end = timeTextOf(to, 'twenty-four');
  return `${start} to ${end}`;
}

function titleOf(isBooked: boolean) {
  if (isBooked) {
    return 'The hall is yours';
  }
  return 'Book the village hall';
}

export default function TimePicker02() {
  const [start, setStart] = useState<number | null>(14 * HOUR);
  const [length, setLength] = useState<Length>('60');
  const [isBooked, setIsBooked] = useState(false);
  const minutes = Number(length);
  const from = start ?? DAY_START;
  const to = from + minutes;
  const problem = problemOf(from, to);
  const hasProblem = problem !== null;
  const isBlocked = hasProblem || start === null;
  const free = nextFreeOf(minutes);

  return (
    <section aria-label='Hall booking' className={CARD}>
      <div>
        <h3 aria-live='polite' className='text-sm font-medium'>
          {titleOf(isBooked)}
        </h3>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {`Thursday 14 May, ${spanTextOf(from, to)}`}
        </p>
      </div>
      <div>
        <div className={TRACK} aria-hidden='true'>
          {BOOKINGS.map((booking) => (
            <span
              key={booking.name}
              className={cn(BLOCK, 'bg-foreground/[0.09] text-foreground/75')}
              style={blockStyleOf(booking.from, booking.to)}
            >
              <span className='truncate'>{booking.name}</span>
            </span>
          ))}
          <span
            className={cn(BLOCK, toneOf(hasProblem))}
            style={blockStyleOf(from, to)}
          >
            <span className='truncate'>You</span>
          </span>
        </div>
        <div
          aria-hidden='true'
          className='text-muted-foreground mt-1 flex justify-between text-[11px] tabular-nums'
        >
          {MARKS.map((mark) => (
            <span key={mark}>{`${mark}:00`}</span>
          ))}
        </div>
      </div>
      {isBooked && (
        <Button variant='outline' onClick={() => setIsBooked(false)}>
          Change the time
        </Button>
      )}
      {!isBooked && (
        <>
          <div className='grid gap-4 sm:grid-cols-[9rem_1fr]'>
            <TimePicker
              label='Starts at'
              value={start}
              hourCycle='twenty-four'
              minuteStep={15}
              min={DAY_START}
              max={DAY_END - 30}
              onValueChange={setStart}
            />
            <div className='flex flex-col gap-1.5'>
              <span className='text-[13px] font-medium'>For how long</span>
              <Segments
                label='For how long'
                value={length}
                segments={LENGTHS}
                onValueChange={setLength}
              />
            </div>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <p
              aria-live='polite'
              className='text-destructive-ink min-w-40 flex-1 text-xs'
            >
              {problem}
            </p>
            {hasProblem && (
              <Button
                variant='outline'
                disabled={free === null}
                onClick={() => setStart(free)}
              >
                Take the next free time
              </Button>
            )}
            <Button disabled={isBlocked} onClick={() => setIsBooked(true)}>
              Book the hall
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
