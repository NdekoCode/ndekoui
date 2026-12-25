'use client';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Segments } from '@/registry/ndeko/ui/segments';

import { HabitGlyph } from './glyphs';
import {
  amountTextOf,
  isHighest,
  weekMarksOf,
  withTargetStep,
  withWeekly,
  type JournalProps,
} from './model';

const WEEKLY_SEGMENTS = ['3', '4', '5', '6', '7'].map((count) => ({
  value: count,
  label: count,
}));

function markLookOf(isMet: boolean) {
  if (isMet) {
    return 'bg-primary';
  }
  return 'bg-foreground/10';
}

function reachedTextOf(count: number, weekly: number) {
  const left = weekly - count;
  if (left <= 0) {
    return `Reached, ${count} days out of 7`;
  }
  if (left === 1) {
    return '1 day to go';
  }
  return `${left} days to go`;
}

type GoalRowProps = JournalProps & {
  index: number;
};

function GoalRow({ index, journal, setJournal }: GoalRowProps) {
  const habit = journal.habits[index];
  const marks = weekMarksOf(journal, index);
  const count = marks.filter(Boolean).length;

  function changeTarget(direction: 1 | -1) {
    setJournal((current) => withTargetStep(current, index, direction));
  }

  function changeWeekly(label: string) {
    setJournal((current) => withWeekly(current, index, Number(label)));
  }

  return (
    <li className='bg-card hairline-ring ring-border flex flex-col gap-4 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
      <div className='flex items-center gap-2.5'>
        <span
          aria-hidden='true'
          className='text-muted-foreground [&_svg]:size-4'
        >
          <HabitGlyph kind={habit.kind} />
        </span>
        <h2 className='min-w-0 flex-1 truncate text-sm font-medium'>
          {habit.name}
        </h2>
        <p className='text-muted-foreground shrink-0 text-xs tabular-nums'>
          {reachedTextOf(count, habit.weekly)}
        </p>
      </div>
      <div aria-hidden='true' className='flex gap-1'>
        {marks.map((isMet, place) => (
          <span
            key={place}
            className={cn(
              'h-2 flex-1 rounded-full transition-colors duration-200',
              markLookOf(isMet)
            )}
          />
        ))}
      </div>
      <div className='flex flex-wrap items-center justify-between gap-x-6 gap-y-3'>
        <div className='flex items-center gap-2'>
          <Button
            variant='outline'
            size='icon-sm'
            disabled={habit.target === habit.step}
            aria-label={`Lower the daily goal of ${habit.name}`}
            onClick={() => changeTarget(-1)}
          >
            <MinusIcon />
          </Button>
          <span className='min-w-24 text-center text-[13px] tabular-nums'>
            {amountTextOf(habit, habit.target)}
          </span>
          <Button
            variant='outline'
            size='icon-sm'
            disabled={isHighest(habit)}
            aria-label={`Raise the daily goal of ${habit.name}`}
            onClick={() => changeTarget(1)}
          >
            <PlusIcon />
          </Button>
        </div>
        <div className='flex items-center gap-2.5'>
          <span className='text-muted-foreground text-xs'>Days a week</span>
          <Segments
            label={`Days a week for ${habit.name}`}
            value={String(habit.weekly)}
            segments={WEEKLY_SEGMENTS}
            onValueChange={changeWeekly}
          />
        </div>
      </div>
    </li>
  );
}

export function Goals({ journal, setJournal }: JournalProps) {
  return (
    <ul aria-label='Goals' className='grid gap-3 @4xl:grid-cols-2'>
      {journal.habits.map((habit, index) => (
        <GoalRow
          key={habit.kind}
          index={index}
          journal={journal}
          setJournal={setJournal}
        />
      ))}
    </ul>
  );
}
