import { Popover, PopoverTrigger } from '@/registry/ndeko/ui/popover';

import { CALENDARS } from './data';
import { focusLater, isMousePress } from './dom';
import { EventDetails } from './event-details';
import {
  isDragged,
  nudge,
  pressEvent,
  setOpen,
  SNAP,
  timeSpanOf,
  yOf,
  type Grip,
  type Placed,
} from './model';
import type { Store } from './store';

const BLOCK =
  'group/event absolute p-px transition-[opacity] duration-150 starting:opacity-0 data-held:z-20 data-held:opacity-80';

const FACE =
  'absolute inset-px flex cursor-pointer flex-col overflow-hidden rounded-md bg-[color-mix(in_oklab,var(--event)_18%,var(--background))] px-1.5 py-1 text-start text-xs outline-none transition-[background-color] duration-150 select-none hover:bg-[color-mix(in_oklab,var(--event)_26%,var(--background))] focus-visible:ring-[3px] focus-visible:ring-ring/40 data-popup-open:bg-[color-mix(in_oklab,var(--event)_30%,var(--background))]';

const RESIZE = 'absolute inset-x-2 bottom-0 z-10 h-2 cursor-ns-resize';

const SHORT = 30;

type Nudge = {
  minutes: number;
  days: number;
};

const NUDGES: Record<string, Nudge | undefined> = {
  ArrowUp: { minutes: -SNAP, days: 0 },
  ArrowDown: { minutes: SNAP, days: 0 },
  ArrowLeft: { minutes: 0, days: -1 },
  ArrowRight: { minutes: 0, days: 1 },
};

export function placeStyleOf({ event, column, columns }: Placed) {
  const top = yOf(event.start);
  const height = yOf(event.end) - top;
  const width = 100 / columns;
  const left = width * column;
  return {
    '--event': CALENDARS[event.calendar].color,
    top: `${top.toFixed(1)}px`,
    height: `${height.toFixed(1)}px`,
    left: `${left.toFixed(2)}%`,
    width: `${width.toFixed(2)}%`,
  } as React.CSSProperties;
}

type EventBlockProps = {
  store: Store;
  placed: Placed;
};

export function EventBlock({ store, placed }: EventBlockProps) {
  const { agenda, act } = store;
  const { event } = placed;
  const { id } = event;
  const isLong = event.end - event.start > SHORT;
  const timeSpan = timeSpanOf(event);

  function press(pointer: React.PointerEvent, grip: Grip) {
    pointer.stopPropagation();
    if (!isMousePress(pointer)) {
      return;
    }
    const from = { x: pointer.clientX, y: pointer.clientY };
    act((agenda) => pressEvent(agenda, id, grip, from));
  }

  function pressKey(key: React.KeyboardEvent) {
    const move = NUDGES[key.key];
    if (!move || !key.altKey) {
      return;
    }
    key.preventDefault();
    key.stopPropagation();
    act((agenda) => nudge(agenda, id, move.minutes, move.days));
    focusLater(`[data-event="${id}"] button`);
  }

  return (
    <div
      data-event={id}
      data-held={isDragged(agenda, id) || undefined}
      className={BLOCK}
      style={placeStyleOf(placed)}
      onPointerDown={(pointer) => press(pointer, 'move')}
      onKeyDown={pressKey}
    >
      <Popover
        open={agenda.open === id}
        onOpenChange={(isOpen) => act((agenda) => setOpen(agenda, id, isOpen))}
      >
        <PopoverTrigger
          className={FACE}
          aria-label={`${event.title}, ${timeSpan}`}
        >
          <span className='truncate font-medium'>{event.title}</span>
          {isLong && (
            <span className='text-muted-foreground truncate tabular-nums'>
              {timeSpan}
            </span>
          )}
        </PopoverTrigger>
        <EventDetails store={store} event={event} />
      </Popover>
      <span
        aria-hidden='true'
        className={RESIZE}
        onPointerDown={(pointer) => press(pointer, 'resize')}
      />
    </div>
  );
}
