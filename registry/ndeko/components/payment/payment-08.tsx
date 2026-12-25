'use client';

import { addDays, format } from 'date-fns';
import { useId, useState } from 'react';
import { toast } from 'sonner';

import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Label } from '@/registry/ndeko/ui/label';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { Switch } from '@/registry/ndeko/ui/switch';

import { moneyOfCents } from './_parts/money';
import { Illustrative, Panel } from './_parts/panel';

const DAILY_CENTS = [41_200, 38_650, 44_900, 52_300, 61_750, 28_400, 19_900];

const WEEK = DAILY_CENTS.length;

const FIRST_DATE = new Date(2026, 11, 23);

const FIRST_WEEKDAY = 2;

const PAYOUT_WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
];

const WEEKDAY_ITEMS = PAYOUT_WEEKDAYS.map((day) => ({
  value: day,
  label: day,
}));

const TURNS = [0, 1, 2, 3];

const HOLD_CENTS = 100_000;

type Rhythm = 'daily' | 'weekly' | 'fortnight';

const RHYTHMS: readonly Segment<Rhythm>[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'fortnight', label: 'Every 2 weeks' },
];

const STEP_DAYS: Record<Rhythm, number> = {
  daily: 1,
  weekly: 7,
  fortnight: 14,
};

type Schedule = {
  rhythm: Rhythm;
  weekday: string;
  holdsSmall: boolean;
};

const FIRST_SCHEDULE: Schedule = {
  rhythm: 'weekly',
  weekday: 'Friday',
  holdsSmall: true,
};

function isSameSchedule(first: Schedule, second: Schedule) {
  const hasSameRhythm = first.rhythm === second.rhythm;
  const hasSameDay = first.weekday === second.weekday;
  const hasSameHold = first.holdsSmall === second.holdsSmall;
  return hasSameRhythm && hasSameDay && hasSameHold;
}

type Payout = {
  label: string;
  days: number;
  cents: number;
  isHeld: boolean;
};

function dateLabelOf(offset: number) {
  return format(addDays(FIRST_DATE, offset), 'EEEE d MMMM');
}

function salesBetween(from: number, to: number) {
  let sales = 0;
  for (let offset = from; offset < to; offset += 1) {
    const weekday = (FIRST_WEEKDAY + offset) % WEEK;
    sales += DAILY_CENTS[weekday];
  }
  return sales;
}

function firstPayoutOf({ rhythm, weekday }: Schedule) {
  if (rhythm === 'daily') {
    return 1;
  }
  const ahead = PAYOUT_WEEKDAYS.indexOf(weekday) + WEEK - FIRST_WEEKDAY;
  const days = ahead % WEEK;
  if (days === 0) {
    return WEEK;
  }
  return days;
}

function payoutsOf(schedule: Schedule) {
  const first = firstPayoutOf(schedule);
  const step = STEP_DAYS[schedule.rhythm];
  const payouts: Payout[] = [];
  let lastPaid = 0;
  for (const turn of TURNS) {
    const day = first + turn * step;
    const cents = salesBetween(lastPaid, day);
    const isHeld = schedule.holdsSmall && cents < HOLD_CENTS;
    payouts.push({
      label: dateLabelOf(day),
      days: day - lastPaid,
      cents,
      isHeld,
    });
    if (!isHeld) {
      lastPaid = day;
    }
  }
  return payouts;
}

function coversOf(payout: Payout) {
  if (payout.isHeld) {
    return 'Under $1,000, joins the next one';
  }
  return `${countOf(payout.days, 'day')} of sales`;
}

function amountInkOf(isHeld: boolean) {
  if (isHeld) {
    return 'text-muted-foreground text-[13px] tabular-nums line-through';
  }
  return 'text-[13px] font-medium tabular-nums';
}

export default function Payment08() {
  const switchId = useId();
  const [schedule, setSchedule] = useState(FIRST_SCHEDULE);
  const [saved, setSaved] = useState(FIRST_SCHEDULE);
  const isUnchanged = isSameSchedule(schedule, saved);
  const hasWeekday = schedule.rhythm !== 'daily';

  function changeWeekday(weekday: string | null) {
    if (weekday) {
      setSchedule({ ...schedule, weekday });
    }
  }

  function save() {
    setSaved(schedule);
    toast.success('Payout schedule saved');
  }

  return (
    <Panel title='Payout schedule' hint='Sent to Alderbank, ends in 0871'>
      <Segments
        value={schedule.rhythm}
        segments={RHYTHMS}
        label='How often'
        className='w-full'
        itemClassName='flex-1'
        onValueChange={(rhythm) => setSchedule({ ...schedule, rhythm })}
      />
      <Fold open={hasWeekday}>
        <div className='flex items-center justify-between gap-3 text-[13px]'>
          <span>Paid out on</span>
          <Select
            items={WEEKDAY_ITEMS}
            value={schedule.weekday}
            onValueChange={changeWeekday}
          >
            <SelectTrigger aria-label='Paid out on' className='w-36'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align='end'>
              {PAYOUT_WEEKDAYS.map((day) => (
                <SelectItem key={day} value={day}>
                  {day}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Fold>
      <div className='flex items-center justify-between gap-3'>
        <Label htmlFor={switchId} className='font-normal'>
          Wait until there is $1,000 to send
        </Label>
        <Switch
          id={switchId}
          checked={schedule.holdsSmall}
          onCheckedChange={(holdsSmall) =>
            setSchedule({ ...schedule, holdsSmall })
          }
        />
      </div>
      <div className='bg-foreground/[0.03] flex flex-col gap-3 rounded-lg p-3'>
        <p className='text-muted-foreground text-xs'>
          Next payouts, estimated from last week
        </p>
        <ol className='flex flex-col gap-3'>
          {payoutsOf(schedule).map((payout) => (
            <li
              key={payout.label}
              className='flex items-center justify-between gap-3'
            >
              <div className='flex min-w-0 flex-col'>
                <span className='truncate text-[13px] font-medium'>
                  {payout.label}
                </span>
                <span className='text-muted-foreground text-xs'>
                  {coversOf(payout)}
                </span>
              </div>
              <span className={amountInkOf(payout.isHeld)}>
                {moneyOfCents(payout.cents)}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <Illustrative text='Illustrative sales' />
      <div className='flex justify-end gap-2'>
        <Button
          type='button'
          variant='ghost'
          disabled={isUnchanged}
          onClick={() => setSchedule(saved)}
        >
          Undo
        </Button>
        <Button type='button' disabled={isUnchanged} onClick={save}>
          Save the schedule
        </Button>
      </div>
    </Panel>
  );
}
