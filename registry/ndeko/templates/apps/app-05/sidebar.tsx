import {
  CalendarCheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';

import { calendarDotOf, CALENDARS, NOW, TODAY } from './data';
import {
  dayOfMonth,
  longDateOf,
  monthCellsOf,
  monthOf,
  monthTitleOf,
} from './dates';
import { focusLater } from './dom';
import {
  countIn,
  eventsOn,
  goTo,
  startNew,
  stepMonth,
  timeSpanOf,
  toggleCalendar,
} from './model';
import type { Store } from './store';

const CELL =
  'relative grid aspect-square cursor-pointer place-items-center rounded-md text-xs tabular-nums outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25';

const INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

type CellState = {
  isChosen: boolean;
  isToday: boolean;
  isOutside: boolean;
};

function cellToneOf({ isChosen, isToday, isOutside }: CellState) {
  if (isChosen) {
    return 'bg-primary text-primary-foreground font-medium';
  }
  if (isToday) {
    return 'bg-primary/10 text-primary-ink font-medium';
  }
  if (isOutside) {
    return 'text-muted-foreground hover:bg-foreground/[0.04]';
  }
  return 'hover:bg-foreground/[0.05]';
}

export function startEvent(store: Store) {
  store.act(startNew);
  focusLater('[data-event-title]');
}

function DayCell({ store, day }: { store: Store; day: number }) {
  const { agenda, act } = store;
  const isChosen = day === agenda.day;
  const isToday = day === TODAY;
  const isOutside = monthOf(day) !== monthOf(agenda.month);
  const hasEvents = eventsOn(agenda, day).length > 0;

  function showDay() {
    act((agenda) => goTo(agenda, day));
    focusLater('[data-sheet-open="calendars"]');
  }

  return (
    <button
      type='button'
      aria-label={longDateOf(day)}
      aria-pressed={isChosen}
      className={cn(CELL, cellToneOf({ isChosen, isToday, isOutside }))}
      onClick={showDay}
    >
      {dayOfMonth(day)}
      {hasEvents && (
        <span className='absolute bottom-1 size-1 rounded-full bg-current opacity-50' />
      )}
    </button>
  );
}

function MiniMonth({ store }: { store: Store }) {
  const { agenda, act } = store;

  return (
    <section aria-label='Pick a day' className='flex flex-col gap-1.5'>
      <div className='flex h-7 items-center justify-between ps-1.5'>
        <h2 className='text-[13px] font-medium'>
          {monthTitleOf(agenda.month)}
        </h2>
        <div className='flex'>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='Previous month'
            onClick={() => act((agenda) => stepMonth(agenda, false))}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant='ghost'
            size='icon-sm'
            aria-label='Next month'
            onClick={() => act((agenda) => stepMonth(agenda, true))}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </div>
      <div className='grid grid-cols-7 gap-px'>
        {INITIALS.map((initial, index) => (
          <span
            key={index}
            aria-hidden='true'
            className='text-muted-foreground grid h-6 place-items-center text-xs'
          >
            {initial}
          </span>
        ))}
        {monthCellsOf(agenda.month).map((day) => (
          <DayCell key={day} store={store} day={day} />
        ))}
      </div>
    </section>
  );
}

function Calendars({ store }: { store: Store }) {
  const { agenda, act } = store;

  return (
    <section aria-label='Calendars' className='flex flex-col gap-1'>
      <h2 className='text-muted-foreground px-1.5 text-xs font-medium'>
        Calendars
      </h2>
      {CALENDARS.map((calendar, index) => (
        <label
          key={calendar.name}
          className='hover:bg-foreground/[0.04] flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-1.5 text-[13px] transition-colors duration-150'
        >
          <Checkbox
            checked={agenda.shown[index]}
            aria-label={`Show ${calendar.name}`}
            onCheckedChange={() =>
              act((agenda) => toggleCalendar(agenda, index))
            }
          />
          <span
            aria-hidden='true'
            className='size-2 shrink-0 rounded-full'
            style={calendarDotOf(index)}
          />
          <span className='min-w-0 flex-1 truncate'>{calendar.name}</span>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {countIn(agenda, index)}
          </span>
        </label>
      ))}
    </section>
  );
}

function UpNext({ store }: { store: Store }) {
  const today = eventsOn(store.agenda, TODAY);
  const left = today.filter((event) => event.end > NOW);
  const next = left.at(0);

  return (
    <section className='bg-card hairline-ring ring-border flex flex-col gap-1 rounded-xl p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
      <h2 className='text-muted-foreground text-xs'>
        {`Left today, ${countOf(left.length, 'event')}`}
      </h2>
      {next && (
        <>
          <p className='truncate text-[13px] font-medium'>{next.title}</p>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {timeSpanOf(next)}
          </p>
        </>
      )}
      {!next && (
        <p className='text-[13px]'>
          Nothing more. The rest of the day is yours.
        </p>
      )}
    </section>
  );
}

export function Sidebar({ store }: { store: Store }) {
  return (
    <div className='flex min-h-0 w-full flex-1 flex-col gap-5 overflow-y-auto'>
      <div className='flex h-8 shrink-0 items-center gap-2 px-1.5'>
        <CalendarCheckIcon className='text-primary-ink size-4.5' />
        <span className='text-sm font-semibold'>Daybook</span>
      </div>
      <Button className='w-full shrink-0' onClick={() => startEvent(store)}>
        <PlusIcon />
        New event
      </Button>
      <MiniMonth store={store} />
      <Calendars store={store} />
      <UpNext store={store} />
    </div>
  );
}
