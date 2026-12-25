'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/registry/ndeko/ui/context-menu';

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col gap-3 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const CELL =
  'focus-visible:ring-ring/25 flex h-14 w-full cursor-default flex-col items-start justify-between rounded-md p-1.5 text-left text-xs transition-colors duration-150 outline-none select-none focus-visible:ring-[3px]';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const NOTHING = 'none';

const FIRST_DAY = 5;

const SHIFTS = [
  {
    value: 'early',
    label: 'Early, 7 am to 3 pm',
    short: 'Early',
    hours: 8,
    tone: 'bg-info/15',
  },
  {
    value: 'late',
    label: 'Late, 3 pm to 9 pm',
    short: 'Late',
    hours: 6,
    tone: 'bg-warning/15',
  },
  {
    value: 'off',
    label: 'Day off',
    short: 'Off',
    hours: 0,
    tone: 'bg-success/10',
  },
];

const FIRST_WEEKS = [
  'early',
  'early',
  'late',
  NOTHING,
  'early',
  'off',
  'off',
  'late',
  'late',
  'early',
  'early',
  NOTHING,
  'off',
  'off',
];

function shiftOf(value: string) {
  return SHIFTS.find((shift) => shift.value === value);
}

function hoursOf(days: readonly string[]) {
  let hours = 0;
  for (const day of days) {
    hours += shiftOf(day)?.hours ?? 0;
  }
  return hours;
}

function openTextOf(days: readonly string[]) {
  const open = days.filter((day) => day === NOTHING).length;
  if (open === 0) {
    return 'Every day is planned';
  }
  if (open === 1) {
    return '1 day left to plan';
  }
  return `${open} days left to plan`;
}

function repeatedOf(days: readonly string[], index: number) {
  const week = Math.floor(index / WEEKDAYS.length);
  const weekEnd = (week + 1) * WEEKDAYS.length;
  return days.map((day, place) => {
    const isRepeated = place >= index && place < weekEnd;
    if (isRepeated) {
      return days[index];
    }
    return day;
  });
}

type DayCellProps = {
  index: number;
  value: string;
  onPlan: (value: string) => void;
  onRepeat: () => void;
};

function DayCell({ index, value, onPlan, onRepeat }: DayCellProps) {
  const number = index + FIRST_DAY;
  const name = `${WEEKDAYS[index % WEEKDAYS.length]} ${number}`;
  const shift = shiftOf(value);
  const short = shift?.short ?? 'Open';
  const tone =
    shift?.tone ?? 'hairline-border border-dashed border-foreground/20';

  return (
    <li>
      <ContextMenu>
        <ContextMenuTrigger>
          <button
            type='button'
            aria-label={`${name}, ${short}`}
            className={cn(CELL, tone)}
          >
            <span className='text-muted-foreground tabular-nums'>{number}</span>
            <span className='max-w-full truncate font-medium'>{short}</span>
          </button>
        </ContextMenuTrigger>
        <ContextMenuContent label={`Plan ${name}`} className='min-w-52'>
          <ContextMenuGroup>
            <ContextMenuGroupLabel>{name}</ContextMenuGroupLabel>
            <ContextMenuRadioGroup value={value} onValueChange={onPlan}>
              {SHIFTS.map((option) => (
                <ContextMenuRadioItem
                  key={option.value}
                  value={option.value}
                  closeOnClick
                >
                  {option.label}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuItem disabled={!shift} onClick={onRepeat}>
            Repeat to the end of the week
          </ContextMenuItem>
          <ContextMenuItem disabled={!shift} onClick={() => onPlan(NOTHING)}>
            Clear the day
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </li>
  );
}

export default function ContextMenu04() {
  const [days, setDays] = useState(FIRST_WEEKS);

  return (
    <section aria-label='Shift planner' className={CARD}>
      <div className='flex items-baseline justify-between gap-3'>
        <h3 className='text-sm font-medium'>{"Naledi's shifts, October"}</h3>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {`${hoursOf(days)} hours`}
        </p>
      </div>
      <div
        aria-hidden='true'
        className='text-muted-foreground grid grid-cols-7 gap-1 px-1.5 text-[11px]'
      >
        {WEEKDAYS.map((weekday) => (
          <span key={weekday}>{weekday}</span>
        ))}
      </div>
      <ul className='grid grid-cols-7 gap-1'>
        {days.map((value, index) => (
          <DayCell
            key={index}
            index={index}
            value={value}
            onPlan={(next) => setDays(days.with(index, next))}
            onRepeat={() => setDays(repeatedOf(days, index))}
          />
        ))}
      </ul>
      <div className='text-muted-foreground flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs'>
        <p>Right press or hold a day to plan it.</p>
        <p aria-live='polite'>{openTextOf(days)}</p>
      </div>
    </section>
  );
}
