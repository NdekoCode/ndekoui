'use client';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

import { HabitGlyph } from './glyphs';
import {
  amountTextOf,
  dayIn,
  fillOf,
  hasMet,
  metCountOf,
  shareOf,
  streakOf,
  streakTextOf,
  withStep,
  type JournalProps,
} from './model';

const PLATE =
  'flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200 [&_svg]:size-4';

const FILL =
  'bg-primary block h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

function plateLookOf(isMet: boolean) {
  if (isMet) {
    return 'bg-success/10 text-success-foreground';
  }
  return 'bg-foreground/5 text-muted-foreground';
}

type CheckInProps = JournalProps & {
  index: number;
};

function CheckIn({ index, journal, setJournal }: CheckInProps) {
  const habit = journal.habits[index];
  const amount = dayIn(journal).amounts[index];
  const streak = streakOf(journal, index);
  const stepText = amountTextOf(habit, habit.step);

  function count(direction: 1 | -1) {
    setJournal((current) => withStep(current, index, direction));
  }

  return (
    <li className='flex items-center gap-3 py-2.5'>
      <span
        aria-hidden='true'
        className={cn(PLATE, plateLookOf(hasMet(journal, index)))}
      >
        <HabitGlyph kind={habit.kind} />
      </span>
      <div className='min-w-0 flex-1'>
        <div className='flex items-baseline justify-between gap-3'>
          <p className='min-w-0 text-[13px] font-medium'>{habit.name}</p>
          <p className='text-muted-foreground shrink-0 text-xs tabular-nums'>
            {amount} of {amountTextOf(habit, habit.target)}
          </p>
        </div>
        <div
          aria-hidden='true'
          className='bg-foreground/10 mt-1.5 h-1.5 overflow-hidden rounded-full'
        >
          <span className={FILL} style={fillOf(shareOf(journal, index))} />
        </div>
        <p className='text-muted-foreground mt-1 text-xs'>
          {streakTextOf(streak)}
        </p>
      </div>
      <div className='flex shrink-0 gap-1'>
        <Button
          variant='ghost'
          size='icon'
          disabled={amount === 0}
          aria-label={`Take ${stepText} off ${habit.name}`}
          onClick={() => count(-1)}
        >
          <MinusIcon />
        </Button>
        <Button
          variant='outline'
          size='icon'
          aria-label={`Add ${stepText} to ${habit.name}`}
          aria-keyshortcuts={String(index + 1)}
          onClick={() => count(1)}
        >
          <PlusIcon />
        </Button>
      </div>
    </li>
  );
}

export function CheckIns({ journal, setJournal }: JournalProps) {
  const { habits } = journal;
  const met = metCountOf(dayIn(journal), habits);

  return (
    <section
      aria-label='Habits'
      className='bg-card hairline-ring ring-border min-w-0 rounded-xl p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'
    >
      <div className='flex items-baseline justify-between gap-3'>
        <h2 className='text-sm font-medium'>Habits</h2>
        <p className='text-muted-foreground text-xs tabular-nums'>
          {met} of {habits.length} reached
        </p>
      </div>
      <ul className='mt-1'>
        {habits.map((habit, index) => (
          <CheckIn
            key={habit.kind}
            index={index}
            journal={journal}
            setJournal={setJournal}
          />
        ))}
      </ul>
    </section>
  );
}
