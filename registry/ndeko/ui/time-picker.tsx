'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { ClockIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldDescription, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/registry/ndeko/ui/popover';

type HourCycle = 'twelve' | 'twenty-four';

type TimePickerProps = {
  label: string;
  /** Minutes since midnight, `null` when empty. */
  value: number | null;
  onValueChange: (value: number | null) => void;
  hourCycle?: HourCycle;
  minuteStep?: number;
  /** Earliest time, in minutes since midnight. */
  min?: number;
  /** Latest time, in minutes since midnight. */
  max?: number;
  description?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
};

type Bounds = { min: number; max: number };

type TimeOption = { value: number; label: string; isDisabled: boolean };

type ColumnProps = {
  label: string;
  options: TimeOption[];
  selected: number | null;
  onSelect: (value: number) => void;
};

const TRIGGER =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 data-popup-open:text-foreground absolute inset-y-0 right-0 flex w-8 cursor-pointer items-center justify-center rounded-md transition-colors duration-150 outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50';

const COLUMN =
  'focus-visible:ring-ring/25 relative flex h-48 w-14 flex-col overflow-y-auto overscroll-contain rounded-md scroll-smooth outline-none [scrollbar-width:none] focus-visible:ring-[3px] motion-reduce:scroll-auto';

const OPTION =
  'flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[13px] tabular-nums transition-colors duration-150 select-none';

const OPTION_ON = 'bg-primary text-primary-foreground font-medium';

const OPTION_OFF = 'text-foreground hover:bg-foreground/5';

const OPTION_DISABLED = 'pointer-events-none opacity-35';

const PROBLEM =
  'text-destructive-ink text-xs transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:-translate-y-0.5 starting:opacity-0 motion-reduce:transition-none';

const OPTION_HEIGHT = 32;

const COLUMN_HEIGHT = 192;

const MINUTES_IN_HOUR = 60;

const HALF_DAY = 12;

const NOON = HALF_DAY * MINUTES_IN_HOUR;

const LAST_MINUTE = 1439;

const FALLBACK_MINUTES = 540;

const UNREADABLE = 'Type a time such as 9:30 pm or 21:30.';

function isWithin(minutes: number, bounds: Bounds) {
  return minutes >= bounds.min && minutes <= bounds.max;
}

function overlaps(from: number, to: number, bounds: Bounds) {
  return from <= bounds.max && to >= bounds.min;
}

function pulledInto(minutes: number, bounds: Bounds) {
  const raised = Math.max(minutes, bounds.min);
  return Math.min(raised, bounds.max);
}

function twoDigitsOf(value: number) {
  return String(value).padStart(2, '0');
}

function hourLabelOf(hour: number, cycle: HourCycle) {
  if (cycle === 'twenty-four') {
    return twoDigitsOf(hour);
  }
  const rest = hour % HALF_DAY;
  return String(rest || HALF_DAY);
}

function hourOf(minutes: number) {
  return Math.floor(minutes / MINUTES_IN_HOUR);
}

function periodOf(minutes: number) {
  return Math.floor(minutes / NOON);
}

function timeTextOf(minutes: number, cycle: HourCycle) {
  const hour = hourLabelOf(hourOf(minutes), cycle);
  const minute = twoDigitsOf(minutes % MINUTES_IN_HOUR);
  if (cycle === 'twenty-four') {
    return `${hour}:${minute}`;
  }
  const period = minutes < NOON ? 'AM' : 'PM';
  return `${hour}:${minute} ${period}`;
}

function shiftedHourOf(hour: number, isMorning: boolean, isEvening: boolean) {
  const namesPeriod = isMorning || isEvening;
  if (!namesPeriod) {
    return hour;
  }
  const isOnClock = hour >= 1 && hour <= HALF_DAY;
  if (!isOnClock) {
    return null;
  }
  const base = hour % HALF_DAY;
  if (isEvening) {
    return base + HALF_DAY;
  }
  return base;
}

/** Splits `9:30`, `930` and `9` into an hour and a minute. */
function clockPartsOf(text: string) {
  const groups = text.match(/\d+/g) ?? [];
  if (groups.length === 2) {
    return groups;
  }
  if (groups.length !== 1) {
    return null;
  }
  const [whole] = groups;
  if (whole.length <= 2) {
    return [whole, '0'];
  }
  return [whole.slice(0, -2), whole.slice(-2)];
}

function parseTime(text: string) {
  const lowered = text.toLowerCase();
  const parts = clockPartsOf(lowered);
  if (!parts) {
    return null;
  }
  const isMorning = lowered.includes('a');
  const isEvening = lowered.includes('p');
  const hour = shiftedHourOf(Number(parts[0]), isMorning, isEvening);
  const minute = Number(parts[1]);
  if (hour === null) {
    return null;
  }
  const isReal = hour < 24 && minute < MINUTES_IN_HOUR;
  if (!isReal) {
    return null;
  }
  return hour * MINUTES_IN_HOUR + minute;
}

function problemOf(minutes: number | null, bounds: Bounds, cycle: HourCycle) {
  if (minutes === null) {
    return UNREADABLE;
  }
  if (isWithin(minutes, bounds)) {
    return null;
  }
  const from = timeTextOf(bounds.min, cycle);
  const to = timeTextOf(bounds.max, cycle);
  return `Pick a time between ${from} and ${to}.`;
}

function hourOptionsOf(current: number, cycle: HourCycle, bounds: Bounds) {
  const isWholeDay = cycle === 'twenty-four';
  const count = isWholeDay ? 24 : HALF_DAY;
  const first = isWholeDay ? 0 : periodOf(current) * HALF_DAY;
  return Array.from({ length: count }, (_, index): TimeOption => {
    const hour = first + index;
    const from = hour * MINUTES_IN_HOUR;
    const to = from + MINUTES_IN_HOUR - 1;
    return {
      value: hour,
      label: hourLabelOf(hour, cycle),
      isDisabled: !overlaps(from, to, bounds),
    };
  });
}

function minuteOptionsOf(current: number, step: number, bounds: Bounds) {
  const options: TimeOption[] = [];
  const stride = Math.max(step, 1);
  for (let minute = 0; minute < MINUTES_IN_HOUR; minute += stride) {
    options.push({
      value: minute,
      label: twoDigitsOf(minute),
      isDisabled: !isWithin(withMinute(current, minute), bounds),
    });
  }
  return options;
}

function periodOptionsOf(bounds: Bounds): TimeOption[] {
  return [
    { value: 0, label: 'AM', isDisabled: !overlaps(0, NOON - 1, bounds) },
    {
      value: 1,
      label: 'PM',
      isDisabled: !overlaps(NOON, LAST_MINUTE, bounds),
    },
  ];
}

function withHour(current: number, hour: number) {
  const minute = current % MINUTES_IN_HOUR;
  return hour * MINUTES_IN_HOUR + minute;
}

function withMinute(current: number, minute: number) {
  const hourStart = current - (current % MINUTES_IN_HOUR);
  return hourStart + minute;
}

function withPeriod(current: number, period: number) {
  return (current % NOON) + period * NOON;
}

function neighbourOf(options: TimeOption[], position: number, key: string) {
  const isFree = (option: TimeOption) => !option.isDisabled;
  switch (key) {
    case 'ArrowDown':
      return options.slice(position + 1).find(isFree);
    case 'ArrowUp': {
      const before = options.slice(0, Math.max(position, 0));
      return before.reverse().find(isFree);
    }
    case 'Home':
      return options.find(isFree);
    case 'End':
      return [...options].reverse().find(isFree);
  }
}

const COLUMN_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

function scrollTopOf(position: number) {
  const margin = (COLUMN_HEIGHT - OPTION_HEIGHT) / 2;
  return Math.max(position * OPTION_HEIGHT - margin, 0);
}

function optionToneOf(isSelected: boolean, isDisabled: boolean) {
  if (isSelected) {
    return OPTION_ON;
  }
  if (isDisabled) {
    return OPTION_DISABLED;
  }
  return OPTION_OFF;
}

function Column({ label, options, selected, onSelect }: ColumnProps) {
  const id = useId();
  const columnRef = useRef<HTMLDivElement>(null);
  const position = options.findIndex((option) => option.value === selected);
  const hasSelection = position !== -1;

  useEffect(() => {
    const column = columnRef.current;
    if (!column || !hasSelection) {
      return;
    }
    column.scrollTop = scrollTopOf(position);
  }, [position, hasSelection]);

  const pressKey = (event: React.KeyboardEvent) => {
    if (!COLUMN_KEYS.includes(event.key)) {
      return;
    }
    event.preventDefault();
    const next = neighbourOf(options, position, event.key);
    if (next) {
      onSelect(next.value);
    }
  };

  return (
    <div
      ref={columnRef}
      id={id}
      role='listbox'
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={hasSelection ? `${id}-${position}` : undefined}
      className={COLUMN}
      onKeyDown={pressKey}
    >
      {options.map((option, index) => (
        <div
          key={option.value}
          id={`${id}-${index}`}
          role='option'
          aria-selected={index === position}
          aria-disabled={option.isDisabled}
          className={cn(
            OPTION,
            optionToneOf(index === position, option.isDisabled)
          )}
          onClick={() => onSelect(option.value)}
        >
          {option.label}
        </div>
      ))}
    </div>
  );
}

function TimePicker({
  label,
  value,
  onValueChange,
  hourCycle = 'twelve',
  minuteStep = 5,
  min = 0,
  max = LAST_MINUTE,
  description,
  error,
  disabled = false,
  className,
}: TimePickerProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const bounds = { min, max };
  const isEmpty = value === null;
  const base = pulledInto(value ?? FALLBACK_MINUTES, bounds);
  const written = isEmpty ? '' : timeTextOf(value, hourCycle);
  const shownProblem = error ?? problem;
  const isInvalid = Boolean(shownProblem);

  const choose = (next: number | null) => {
    setDraft(null);
    setProblem(null);
    onValueChange(next);
  };

  const choosePulled = (next: number) => choose(pulledInto(next, bounds));

  const settle = () => {
    if (draft === null) {
      return;
    }
    if (draft.trim() === '') {
      choose(null);
      return;
    }
    const minutes = parseTime(draft);
    const nextProblem = problemOf(minutes, bounds, hourCycle);
    if (nextProblem !== null) {
      setProblem(nextProblem);
      return;
    }
    choose(minutes);
  };

  const typeText = (text: string) => {
    setProblem(null);
    setDraft(text);
  };

  const pressKey = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case 'Enter':
        settle();
        break;
      case 'ArrowUp':
        event.preventDefault();
        choosePulled(base + minuteStep);
        break;
      case 'ArrowDown':
        event.preventDefault();
        choosePulled(base - minuteStep);
        break;
    }
  };

  return (
    <Field className={className} disabled={disabled} invalid={isInvalid}>
      <FieldLabel>{label}</FieldLabel>
      <div className='relative'>
        <Input
          className='pe-8 tabular-nums'
          disabled={disabled}
          value={draft ?? written}
          autoComplete='off'
          placeholder={timeTextOf(FALLBACK_MINUTES, hourCycle)}
          onValueChange={typeText}
          onBlur={settle}
          onKeyDown={pressKey}
        />
        <Popover>
          <PopoverTrigger
            className={TRIGGER}
            disabled={disabled}
            aria-label={`Choose ${label}`}
          >
            <ClockIcon className='size-4' />
          </PopoverTrigger>
          <PopoverContent align='end' className='w-auto p-2'>
            <div className='flex gap-1'>
              <Column
                label='Hour'
                options={hourOptionsOf(base, hourCycle, bounds)}
                selected={isEmpty ? null : hourOf(value)}
                onSelect={(hour) => choosePulled(withHour(base, hour))}
              />
              <Column
                label='Minute'
                options={minuteOptionsOf(base, minuteStep, bounds)}
                selected={isEmpty ? null : value % MINUTES_IN_HOUR}
                onSelect={(minute) => choosePulled(withMinute(base, minute))}
              />
              {hourCycle === 'twelve' && (
                <Column
                  label='Morning or afternoon'
                  options={periodOptionsOf(bounds)}
                  selected={isEmpty ? null : periodOf(value)}
                  onSelect={(period) => choosePulled(withPeriod(base, period))}
                />
              )}
            </div>
            <div className='mt-2 flex items-center justify-between gap-2'>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                disabled={isEmpty}
                onClick={() => choose(null)}
              >
                Clear
              </Button>
              <PopoverClose render={<Button variant='secondary' size='sm' />}>
                Done
              </PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
      {isInvalid && (
        <p role='alert' className={PROBLEM}>
          {shownProblem}
        </p>
      )}
    </Field>
  );
}

export {
  parseTime,
  TimePicker,
  timeTextOf,
  type HourCycle,
  type TimePickerProps,
};
