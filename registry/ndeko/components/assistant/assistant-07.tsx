'use client';

import { useState } from 'react';

import { CalendarCheckIcon, UndoIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { ENTER, HINT, PICK, PanelCard, WELL } from './_parts/panel';

const FIRST = 540;

const LAST = 1_020;

const NOW = 585;

const STEP = 30;

const NOON = 720;

const PIXELS_PER_HOUR = 44;

const MOST_SLOTS = 4;

const HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];

const SLOT = 'flex w-full cursor-pointer flex-col gap-0.5 px-3 py-2.5';

const EVENT =
  'absolute inset-x-0 overflow-hidden rounded-md px-2 py-0.5 text-xs';

const PREVIEW =
  'absolute inset-x-0 overflow-hidden rounded-md px-2 py-0.5 text-xs font-medium transition-[top,height,background-color,color] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const EVENTS = [
  { title: 'Team review', from: 540, to: 600 },
  { title: 'Call with Halden Prints', from: 660, to: 705 },
  { title: 'Lunch', from: 750, to: 810 },
  { title: 'Workshop visit', from: 900, to: 990 },
];

type Length = '30' | '45' | '60';

const LENGTHS: Segment<Length>[] = [
  { value: '30', label: '30 min' },
  { value: '45', label: '45 min' },
  { value: '60', label: '1 hour' },
];

type Moment = 'any' | 'morning' | 'afternoon';

const MOMENTS: Segment<Moment>[] = [
  { value: 'any', label: 'Any time' },
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
];

function isFree(from: number, to: number) {
  return EVENTS.every((event) => to <= event.from || from >= event.to);
}

function isInMoment(from: number, moment: Moment) {
  if (moment === 'morning') {
    return from < NOON;
  }
  if (moment === 'afternoon') {
    return from >= NOON;
  }
  return true;
}

function slotsOf(length: number, moment: Moment) {
  const slots: number[] = [];
  let earliest = NOW;
  for (let from = FIRST; from + length <= LAST; from += STEP) {
    const isOpen = isFree(from, from + length);
    const isWanted = isOpen && isInMoment(from, moment);
    if (isWanted && from >= earliest) {
      slots.push(from);
      earliest = from + length + STEP;
    }
  }
  return slots.slice(0, MOST_SLOTS);
}

function twoDigitsOf(value: number) {
  return String(value).padStart(2, '0');
}

function clockOf(minute: number) {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return `${twoDigitsOf(hours)}:${twoDigitsOf(minutes)}`;
}

function rangeOf(from: number, length: number) {
  const start = clockOf(from);
  const end = clockOf(from + length);
  return `${start} to ${end}`;
}

function reasonOf(from: number, length: number) {
  const to = from + length;
  const hasRestBefore = isFree(from - STEP, to);
  const hasRestAfter = isFree(from, to + STEP);
  if (hasRestBefore && hasRestAfter) {
    return 'Half an hour free on both sides';
  }
  if (hasRestBefore) {
    return 'Free before, a meeting soon after';
  }
  if (hasRestAfter) {
    return 'Right after a meeting, free later';
  }
  return 'Fits between two meetings';
}

function pixelsOf(minutes: number) {
  return Math.floor((minutes * PIXELS_PER_HOUR) / 60);
}

function placeOf(from: number, to: number) {
  const top = pixelsOf(from - FIRST);
  const height = pixelsOf(to - from) - 2;
  return { top, height };
}

function eventToneOf(end: number) {
  if (end <= NOW) {
    return 'bg-foreground/5 text-muted-foreground';
  }
  return 'bg-foreground/10';
}

function previewToneOf(isBooked: boolean) {
  if (isBooked) {
    return 'bg-primary text-primary-foreground';
  }
  return 'bg-primary/15 text-foreground';
}

export default function Assistant07() {
  const [length, setLength] = useState<Length>('45');
  const [moment, setMoment] = useState<Moment>('any');
  const [picked, setPicked] = useState<number | null>(null);
  const [isBooked, setIsBooked] = useState(false);
  const minutes = Number(length);
  const slots = slotsOf(minutes, moment);
  const bookedFrom = picked ?? FIRST;

  function changeLength(next: Length) {
    setLength(next);
    setPicked(null);
  }

  function changeMoment(next: Moment) {
    setMoment(next);
    setPicked(null);
  }

  return (
    <PanelCard
      className='max-w-2xl'
      title='A moment with Jonas'
      hint='Thursday. The times come from the gaps in both calendars.'
      note='Fictional calendar.'
    >
      <div className='grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]'>
        <div className='flex flex-col gap-3'>
          {isBooked && (
            <div
              role='status'
              className={cn(
                WELL,
                ENTER,
                'flex flex-col items-start gap-3 p-4 text-[13px]'
              )}
            >
              <CalendarCheckIcon className='text-success-foreground size-5' />
              <p>
                Booked, {rangeOf(bookedFrom, minutes)}. Jonas gets the
                invitation.
              </p>
              <Button variant='outline' onClick={() => setIsBooked(false)}>
                <UndoIcon />
                Take it back
              </Button>
            </div>
          )}
          {!isBooked && (
            <>
              <Segments
                value={length}
                segments={LENGTHS}
                label='Length of the meeting'
                onValueChange={changeLength}
              />
              <Segments
                value={moment}
                segments={MOMENTS}
                label='Part of the day'
                onValueChange={changeMoment}
              />
              <div aria-live='polite' className='flex flex-col gap-1.5'>
                {slots.length === 0 && (
                  <p className='text-muted-foreground py-6 text-center text-[13px]'>
                    No gap is long enough. Try a shorter meeting.
                  </p>
                )}
                {slots.map((from) => {
                  const isPicked = from === picked;
                  return (
                    <button
                      key={`${from}-${minutes}`}
                      type='button'
                      aria-pressed={isPicked}
                      className={cn(
                        PICK,
                        SLOT,
                        isPicked && 'bg-primary/10',
                        !isPicked &&
                          'bg-foreground/[0.03] hover:bg-foreground/[0.06]'
                      )}
                      onClick={() => setPicked(from)}
                    >
                      <span className='text-[13px] font-medium tabular-nums'>
                        {rangeOf(from, minutes)}
                      </span>
                      <span className={HINT}>{reasonOf(from, minutes)}</span>
                    </button>
                  );
                })}
              </div>
              <Button
                disabled={picked === null}
                onClick={() => setIsBooked(true)}
              >
                Book this time
              </Button>
            </>
          )}
        </div>
        <div
          className='relative ms-11 mt-2 mb-2'
          style={{ height: pixelsOf(LAST - FIRST) }}
        >
          {HOURS.map((hour) => (
            <div
              key={hour}
              aria-hidden='true'
              className='bg-foreground/[0.07] absolute inset-x-0 h-px'
              style={{ top: pixelsOf(hour * 60 - FIRST) }}
            >
              <span className='text-muted-foreground absolute -left-11 -translate-y-1/2 text-xs tabular-nums'>
                {clockOf(hour * 60)}
              </span>
            </div>
          ))}
          {EVENTS.map((event) => (
            <div
              key={event.title}
              className={cn(EVENT, eventToneOf(event.to))}
              style={placeOf(event.from, event.to)}
            >
              <span className='block truncate'>{event.title}</span>
            </div>
          ))}
          {picked !== null && (
            <div
              className={cn(ENTER, PREVIEW, previewToneOf(isBooked))}
              style={placeOf(picked, picked + minutes)}
            >
              <span className='block truncate'>With Jonas</span>
            </div>
          )}
          <div
            aria-hidden='true'
            className='bg-destructive pointer-events-none absolute inset-x-0 h-px'
            style={{ top: pixelsOf(NOW - FIRST) }}
          >
            <span className='bg-destructive absolute -left-1 size-2 -translate-y-[3.5px] rounded-full' />
          </div>
        </div>
      </div>
    </PanelCard>
  );
}
