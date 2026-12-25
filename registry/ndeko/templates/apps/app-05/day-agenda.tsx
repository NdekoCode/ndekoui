import { MapPinIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Popover, PopoverTrigger } from '@/registry/ndeko/ui/popover';

import { calendarDotOf, TODAY } from './data';
import {
  clockOf,
  dayOfMonth,
  daysFrom,
  longDateOf,
  shortWeekdayOf,
} from './dates';
import { EventDetails } from './event-details';
import { eventsOn, goTo, setOpen, weekOf, type AgendaEvent } from './model';
import type { Store } from './store';

const STRIP_DAY =
  'relative flex h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl text-xs outline-none transition-[background-color,scale] duration-150 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:ring-[3px] focus-visible:ring-ring/40';

const ROW =
  'hover:bg-foreground/[0.04] data-popup-open:bg-foreground/[0.05] flex min-h-14 w-full cursor-pointer items-stretch gap-3 rounded-xl px-2 py-2 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/40';

const DAYS_AHEAD = 7;

function stripToneOf(isChosen: boolean, isToday: boolean) {
  if (isChosen) {
    return 'bg-primary text-primary-foreground';
  }
  if (isToday) {
    return 'text-primary-ink bg-primary/10';
  }
  return 'hover:bg-foreground/[0.05]';
}

function headingOf(day: number) {
  const date = longDateOf(day);
  if (day === TODAY) {
    return `Today, ${date}`;
  }
  if (day === TODAY + 1) {
    return `Tomorrow, ${date}`;
  }
  return date;
}

function AgendaRow({ store, event }: { store: Store; event: AgendaEvent }) {
  const { agenda, act } = store;
  const { id } = event;

  return (
    <li>
      <Popover
        open={agenda.open === id}
        onOpenChange={(isOpen) => act((agenda) => setOpen(agenda, id, isOpen))}
      >
        <PopoverTrigger className={ROW}>
          <span className='text-muted-foreground flex w-10 shrink-0 flex-col text-xs leading-5 tabular-nums'>
            <span className='text-foreground'>{clockOf(event.start)}</span>
            <span>{clockOf(event.end)}</span>
          </span>
          <span
            aria-hidden='true'
            className='w-1 shrink-0 rounded-full'
            style={calendarDotOf(event.calendar)}
          />
          <span className='flex min-w-0 flex-1 flex-col'>
            <span className='truncate text-sm font-medium'>{event.title}</span>
            {event.place && (
              <span className='text-muted-foreground flex min-w-0 items-center gap-1 text-xs leading-5'>
                <MapPinIcon className='size-3 shrink-0' />
                <span className='truncate'>{event.place}</span>
              </span>
            )}
          </span>
        </PopoverTrigger>
        <EventDetails store={store} event={event} />
      </Popover>
    </li>
  );
}

function AgendaDay({ store, day }: { store: Store; day: number }) {
  const events = eventsOn(store.agenda, day);
  const isEmpty = events.length === 0;

  return (
    <section className='flex flex-col gap-0.5'>
      <h2 className='bg-background text-muted-foreground sticky top-0 z-10 px-2 py-1.5 text-xs font-medium'>
        {headingOf(day)}
      </h2>
      {isEmpty && (
        <p className='text-muted-foreground px-2 py-2 text-[13px]'>
          Nothing planned.
        </p>
      )}
      {!isEmpty && (
        <ul className='flex flex-col'>
          {events.map((event) => (
            <AgendaRow key={event.id} store={store} event={event} />
          ))}
        </ul>
      )}
    </section>
  );
}

function StripDay({ store, day }: { store: Store; day: number }) {
  const { agenda, act } = store;
  const isChosen = day === agenda.day;
  const hasEvents = eventsOn(agenda, day).length > 0;

  return (
    <button
      type='button'
      aria-label={longDateOf(day)}
      aria-pressed={isChosen}
      className={cn(STRIP_DAY, stripToneOf(isChosen, day === TODAY))}
      onClick={() => act((agenda) => goTo(agenda, day))}
    >
      <span>{shortWeekdayOf(day)}</span>
      <span className='text-[15px] font-medium tabular-nums'>
        {dayOfMonth(day)}
      </span>
      {hasEvents && (
        <span className='absolute bottom-1 size-1 rounded-full bg-current opacity-60' />
      )}
    </button>
  );
}

export function DayAgenda({ store }: { store: Store }) {
  const { agenda } = store;

  return (
    <div className='flex min-h-0 flex-1 flex-col'>
      <div
        role='group'
        aria-label='Days of this week'
        className='grid shrink-0 grid-cols-7 gap-0.5 px-2 pb-2'
      >
        {weekOf(agenda).map((day) => (
          <StripDay key={day} store={store} day={day} />
        ))}
      </div>
      <div className='flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-2 pb-6'>
        {daysFrom(agenda.day, DAYS_AHEAD).map((day) => (
          <AgendaDay key={day} store={store} day={day} />
        ))}
      </div>
    </div>
  );
}
