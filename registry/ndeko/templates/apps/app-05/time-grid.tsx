import { toast } from 'sonner';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import { cn } from '@/registry/ndeko/lib/utils';

import { NOW, TODAY } from './data';
import { clockOf, dayOfMonth, longDateOf, shortWeekdayOf } from './dates';
import { capturePointer, focusLater, isMousePress } from './dom';
import { EventBlock, placeStyleOf } from './event-block';
import {
  cancelDrag,
  creatingOn,
  daysOf,
  dragTo,
  eventsOn,
  FIRST_HOUR,
  goTo,
  hasMoved,
  HOUR_PX,
  LAST_HOUR,
  layOut,
  minuteAt,
  pressEmpty,
  release,
  restore,
  timeSpanOf,
  yOf,
  type AgendaEvent,
} from './model';
import type { Store } from './store';

const DAY_BUTTON =
  'group/day flex h-12 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg text-xs outline-none transition-colors duration-150 hover:bg-foreground/[0.04] focus-visible:ring-[3px] focus-visible:ring-ring/25';

const DATE =
  'grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[13px] font-medium tabular-nums';

const GHOST =
  'border-primary bg-primary/10 text-primary-ink pointer-events-none absolute rounded-md border border-dashed px-1.5 py-1 text-xs font-medium tabular-nums';

const HOUR_COUNT = LAST_HOUR - FIRST_HOUR;

const HOURS = Array.from(
  { length: HOUR_COUNT },
  (_, index) => FIRST_HOUR + index
);

const LABELLED_HOURS = HOURS.slice(1);

const GRID_STYLE = { height: HOUR_COUNT * HOUR_PX + 16 };

function dateToneOf(isToday: boolean) {
  if (isToday) {
    return 'bg-primary text-primary-foreground';
  }
  return 'text-foreground';
}

function currentOf(isToday: boolean) {
  if (isToday) {
    return 'date';
  }
  return undefined;
}

function columnsStyleOf(count: number) {
  return { gridTemplateColumns: `repeat(${count},minmax(0,1fr))` };
}

function finishDrag({ act, peek }: Store) {
  const { drag } = peek();
  if (!drag) {
    return;
  }
  act(release);
  const { isWriting, message } = peek();
  if (isWriting) {
    focusLater('[data-event-title]');
  }
  if (!hasMoved(drag)) {
    return;
  }
  toast(message, {
    action: {
      label: 'Undo',
      onClick: () => act((agenda) => restore(agenda, drag.origin)),
    },
  });
}

type DayHeadsProps = {
  store: Store;
  days: readonly number[];
};

function DayHeads({ store, days }: DayHeadsProps) {
  function showDay(day: number) {
    store.act((agenda) => ({ ...goTo(agenda, day), view: 'day' }));
  }

  return (
    <div className='flex shrink-0 pe-2 pb-1'>
      <span className='w-14 shrink-0' />
      <div className='grid min-w-0 flex-1' style={columnsStyleOf(days.length)}>
        {days.map((day) => (
          <button
            key={day}
            type='button'
            className={DAY_BUTTON}
            aria-label={`Show ${longDateOf(day)}`}
            aria-current={currentOf(day === TODAY)}
            onClick={() => showDay(day)}
          >
            <span className='text-muted-foreground'>{shortWeekdayOf(day)}</span>
            <span className={cn(DATE, dateToneOf(day === TODAY))}>
              {dayOfMonth(day)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Hours() {
  return (
    <div aria-hidden='true' className='relative w-14 shrink-0'>
      {LABELLED_HOURS.map((hour) => (
        <span
          key={hour}
          className='text-muted-foreground absolute end-2.5 -translate-y-1/2 text-xs tabular-nums'
          style={{ top: yOf(hour * 60) }}
        >
          {clockOf(hour * 60)}
        </span>
      ))}
    </div>
  );
}

function NowLine() {
  return (
    <div
      className='pointer-events-none absolute inset-x-0 z-10 flex -translate-y-1/2 items-center'
      style={{ top: `${yOf(NOW).toFixed(1)}px` }}
    >
      <span className='bg-primary -ms-1 size-2 rounded-full' />
      <span className='bg-primary h-px flex-1' />
      <span className='sr-only'>{`Now, ${clockOf(NOW)}`}</span>
    </div>
  );
}

function Ghost({ event }: { event: AgendaEvent }) {
  const style = placeStyleOf({ event, column: 0, columns: 1 });

  return (
    <div className={GHOST} style={style}>
      {timeSpanOf(event)}
    </div>
  );
}

function DayColumn({ store, day }: { store: Store; day: number }) {
  const { agenda, act } = store;
  const placedEvents = layOut(eventsOn(agenda, day));
  const creating = creatingOn(agenda, day);
  const isToday = day === TODAY;

  function press(pointer: React.PointerEvent) {
    if (!isMousePress(pointer)) {
      return;
    }
    const column = pointer.currentTarget.getBoundingClientRect();
    const minute = minuteAt(pointer.clientY - column.top);
    const from = { x: pointer.clientX, y: pointer.clientY };
    act((agenda) => pressEmpty(agenda, day, minute, from));
  }

  return (
    <div
      role='group'
      aria-label={longDateOf(day)}
      className={cn(
        'relative h-full min-w-0 shadow-[-1px_0_0_var(--border)]',
        isToday && 'bg-primary/[0.03]'
      )}
      onPointerDown={press}
    >
      {isToday && <NowLine />}
      {placedEvents.map((placed) => (
        <EventBlock key={placed.event.id} store={store} placed={placed} />
      ))}
      {creating && <Ghost event={creating} />}
    </div>
  );
}

export function TimeGrid({ store }: { store: Store }) {
  const { agenda, act, peek } = store;
  const { schedule } = useTimeouts();
  const days = daysOf(agenda);
  const isDragging = agenda.drag !== null;

  function movePointer(pointer: React.PointerEvent) {
    const { drag } = peek();
    if (!drag) {
      return;
    }
    const grid = pointer.currentTarget.getBoundingClientRect();
    const dayWidth = grid.width / days.length;
    const to = { x: pointer.clientX, y: pointer.clientY };
    act((agenda) => dragTo(agenda, to, dayWidth));
    const isMoving = peek().drag?.isMoving;
    const begins = isMoving && !drag.isMoving;
    if (begins) {
      capturePointer(pointer);
      focusLater('[data-time-panel]');
    }
  }

  function liftPointer() {
    const isCreating = peek().drag?.grip === 'create';
    if (isCreating) {
      // NOTE: the click that ends this press would otherwise land outside the dialog and close it.
      schedule(() => finishDrag(store), 0);
      return;
    }
    finishDrag(store);
  }

  function press(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      act(cancelDrag);
    }
  }

  return (
    <div
      data-time-panel='true'
      tabIndex={-1}
      className='flex min-h-0 min-w-0 flex-1 flex-col outline-none'
      onKeyDown={press}
    >
      <DayHeads store={store} days={days} />
      <div className='min-h-0 flex-1 overflow-y-auto pe-2'>
        <div className='flex pb-4' style={GRID_STYLE}>
          <Hours />
          <div
            data-time-grid='true'
            data-dragging={isDragging || undefined}
            className='relative grid min-w-0 flex-1 select-none data-dragging:cursor-grabbing'
            style={columnsStyleOf(days.length)}
            onPointerMove={movePointer}
            onPointerUp={liftPointer}
            onPointerCancel={() => act(cancelDrag)}
          >
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0'
            >
              {HOURS.map((hour) => (
                <span
                  key={hour}
                  className='bg-border/70 absolute inset-x-0 h-px'
                  style={{ top: yOf(hour * 60) }}
                />
              ))}
            </div>
            {days.map((day) => (
              <DayColumn key={day} store={store} day={day} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
