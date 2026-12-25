import { ChevronLeftIcon, ChevronRightIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';
import { Input } from '@/registry/ndeko/ui/input';

import { calendarDotOf, CALENDARS } from './data';
import { longDateOf } from './dates';
import { holdTyping } from './dom';
import {
  changeDraft,
  save,
  timeProblemOf,
  titleProblemOf,
  type Draft,
} from './model';
import type { Store } from './store';

const LABEL = 'text-[13px] font-medium';

const CHOICE =
  'bg-foreground/[0.04] hover:bg-foreground/[0.07] has-checked:bg-primary/10 has-checked:text-primary-ink has-focus-visible:ring-ring/40 flex h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-[13px] transition-colors duration-150 has-focus-visible:ring-[3px]';

function headingOf(draft: Draft) {
  if (draft.id === null) {
    return 'New event';
  }
  return 'Edit event';
}

function Problem({ text }: { text: string | undefined }) {
  if (!text) {
    return null;
  }
  return (
    <p role='alert' className='text-destructive-ink text-xs'>
      {text}
    </p>
  );
}

type DayFieldProps = {
  day: number;
  onChange: (day: number) => void;
};

function DayField({ day, onChange }: DayFieldProps) {
  return (
    <div role='group' aria-label='Day' className='flex flex-col gap-1.5'>
      <span className={LABEL}>Day</span>
      <div className='bg-foreground/[0.04] flex h-9 items-center justify-between rounded-md px-0.5'>
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label='One day earlier'
          onClick={() => onChange(day - 1)}
        >
          <ChevronLeftIcon />
        </Button>
        <span aria-live='polite' className='truncate text-[13px] tabular-nums'>
          {longDateOf(day)}
        </span>
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label='One day later'
          onClick={() => onChange(day + 1)}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  );
}

type CalendarFieldProps = {
  chosen: number;
  onChange: (calendar: number) => void;
};

function CalendarField({ chosen, onChange }: CalendarFieldProps) {
  return (
    <fieldset className='flex flex-col gap-1.5'>
      <legend className={cn(LABEL, 'mb-1.5')}>Calendar</legend>
      <div className='flex flex-wrap gap-1.5'>
        {CALENDARS.map((calendar, index) => (
          <label key={calendar.name} className={CHOICE}>
            <input
              type='radio'
              name='event-calendar'
              className='sr-only'
              checked={index === chosen}
              onChange={() => onChange(index)}
            />
            <span
              aria-hidden='true'
              className='size-2 rounded-full'
              style={calendarDotOf(index)}
            />
            {calendar.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type TimeFieldProps = {
  label: string;
  value: string;
  isInvalid: boolean;
  onChange: (time: string) => void;
};

function TimeField({ label, value, isInvalid, onChange }: TimeFieldProps) {
  return (
    <label className='flex flex-col gap-1.5'>
      <span className={LABEL}>{label}</span>
      <Input
        type='time'
        step={900}
        aria-invalid={isInvalid}
        value={value}
        onValueChange={onChange}
      />
    </label>
  );
}

function problemsOf(draft: Draft) {
  if (!draft.hasTried) {
    return {};
  }
  return { title: titleProblemOf(draft), time: timeProblemOf(draft) };
}

function Fields({ store, draft }: { store: Store; draft: Draft }) {
  const { act } = store;
  const problems = problemsOf(draft);
  const hasTimeProblem = problems.time !== undefined;

  function write(change: Partial<Draft>) {
    act((agenda) => changeDraft(agenda, change));
  }

  function submit(event: React.SyntheticEvent) {
    event.preventDefault();
    act(save);
  }

  function cancel() {
    act((agenda) => ({ ...agenda, isWriting: false }));
  }

  return (
    <form
      noValidate
      className='flex flex-col gap-4'
      onSubmit={submit}
      onKeyDown={holdTyping}
    >
      <label className='flex flex-col gap-1.5'>
        <span className={LABEL}>Title</span>
        <Input
          data-event-title='true'
          aria-invalid={problems.title !== undefined}
          placeholder='What is happening?'
          value={draft.title}
          onValueChange={(title) => write({ title })}
        />
        <Problem text={problems.title} />
      </label>
      <DayField day={draft.day} onChange={(day) => write({ day })} />
      <div className='flex flex-col gap-1.5'>
        <div className='grid grid-cols-2 gap-3'>
          <TimeField
            label='Starts'
            value={draft.start}
            isInvalid={hasTimeProblem}
            onChange={(start) => write({ start })}
          />
          <TimeField
            label='Ends'
            value={draft.end}
            isInvalid={hasTimeProblem}
            onChange={(end) => write({ end })}
          />
        </div>
        <Problem text={problems.time} />
      </div>
      <label className='flex flex-col gap-1.5'>
        <span className={LABEL}>Place</span>
        <Input
          placeholder='Room, address or call'
          value={draft.place}
          onValueChange={(place) => write({ place })}
        />
      </label>
      <CalendarField
        chosen={draft.calendar}
        onChange={(calendar) => write({ calendar })}
      />
      <div className='flex justify-end gap-2 pt-1'>
        <Button type='button' variant='ghost' onClick={cancel}>
          Cancel
        </Button>
        <Button type='submit'>Save event</Button>
      </div>
    </form>
  );
}

export function EventForm({ store }: { store: Store }) {
  const { agenda, act } = store;
  const { draft, isWriting } = agenda;

  return (
    <Dialog
      open={isWriting}
      onOpenChange={(isOpen) =>
        act((agenda) => ({ ...agenda, isWriting: isOpen }))
      }
    >
      <DialogContent className='sm:max-w-md'>
        {draft && (
          <div className='flex flex-col gap-5'>
            <DialogHeader>
              <DialogTitle>{headingOf(draft)}</DialogTitle>
              <DialogDescription>
                The day runs from 07:00 to 21:00.
              </DialogDescription>
            </DialogHeader>
            <Fields store={store} draft={draft} />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
