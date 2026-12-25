'use client';

import { cn } from '@/registry/ndeko/lib/utils';

import {
  dayIn,
  metCountOf,
  weekOf,
  withWeekDay,
  type Day,
  type JournalProps,
} from './model';

const DAY =
  'focus-visible:ring-ring/25 flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-lg px-1 py-2 text-xs outline-none transition-colors duration-150 focus-visible:ring-[3px] @3xl:max-w-20';

const ARC =
  'stroke-primary fill-none transition-[stroke-dashoffset] duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

function dayLookOf(isSelected: boolean) {
  if (isSelected) {
    return 'bg-foreground/[0.07] font-medium';
  }
  return 'text-muted-foreground hover:bg-foreground/[0.03]';
}

function arcStyleOf(met: number, total: number): React.CSSProperties {
  const left = 1 - met / total;
  return { strokeDasharray: 1, strokeDashoffset: left.toFixed(3) };
}

type StripDayProps = {
  day: Day;
  met: number;
  total: number;
  isSelected: boolean;
  onSelect: () => void;
};

function StripDay({ day, met, total, isSelected, onSelect }: StripDayProps) {
  const { name, date } = day;

  return (
    <button
      type='button'
      aria-pressed={isSelected}
      aria-label={`${name} ${date} March, ${met} of ${total} habits`}
      onClick={onSelect}
      className={cn(DAY, dayLookOf(isSelected))}
    >
      <span>{name.slice(0, 3)}</span>
      <span className='relative flex size-9 items-center justify-center'>
        <svg
          viewBox='0 0 36 36'
          aria-hidden='true'
          className='absolute inset-0 size-full -rotate-90'
        >
          <circle
            cx='18'
            cy='18'
            r='16'
            strokeWidth='3'
            className='stroke-foreground/10 fill-none'
          />
          <circle
            cx='18'
            cy='18'
            r='16'
            pathLength='1'
            strokeWidth='3'
            strokeLinecap='round'
            className={cn(ARC, met === 0 && 'opacity-0')}
            style={arcStyleOf(met, total)}
          />
        </svg>
        <span className='text-foreground text-[13px] tabular-nums'>{date}</span>
      </span>
    </button>
  );
}

export function WeekStrip({ journal, setJournal }: JournalProps) {
  const { habits } = journal;
  const selected = dayIn(journal);

  function select(place: number) {
    setJournal((current) => withWeekDay(current, place));
  }

  return (
    <div
      role='group'
      aria-label='Last 7 days'
      className='flex shrink-0 justify-between gap-0.5 @3xl:justify-start @3xl:gap-2'
    >
      {weekOf(journal).map((day, place) => (
        <StripDay
          key={day.date}
          day={day}
          met={metCountOf(day, habits)}
          total={habits.length}
          isSelected={day === selected}
          onSelect={() => select(place)}
        />
      ))}
    </div>
  );
}
