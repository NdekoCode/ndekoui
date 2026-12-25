import { CALENDARS, FIRST_EVENTS, TODAY } from './data';
import {
  clockOf,
  daysFrom,
  longDateOf,
  minutesFrom,
  nextMonthOf,
  previousMonthOf,
  shortDateOf,
  weekStartOf,
} from './dates';

export const HOUR_PX = 52;

export const FIRST_HOUR = 7;

export const LAST_HOUR = 21;

export const SNAP = 15;

const FIRST_MINUTE = FIRST_HOUR * 60;

const LAST_MINUTE = LAST_HOUR * 60;

const USUAL_LENGTH = 60;

const DRAG_SLACK_PX = 4;

export type View = 'week' | 'day';

export type AgendaEvent = {
  id: number;
  title: string;
  calendar: number;
  day: number;
  /** Minutes since midnight. */
  start: number;
  end: number;
  place: string;
  guests: readonly string[];
};

export type Draft = {
  id: number | null;
  title: string;
  calendar: number;
  day: number;
  start: string;
  end: string;
  place: string;
  hasTried: boolean;
};

export type Grip = 'create' | 'move' | 'resize';

export type Point = {
  x: number;
  y: number;
};

export type Drag = {
  grip: Grip;
  from: Point;
  isMoving: boolean;
  event: AgendaEvent;
  origin: AgendaEvent;
};

export type Placed = {
  event: AgendaEvent;
  column: number;
  columns: number;
};

export type Agenda = {
  view: View;
  day: number;
  month: number;
  events: readonly AgendaEvent[];
  shown: readonly boolean[];
  open: number | null;
  drag: Drag | null;
  draft: Draft | null;
  isWriting: boolean;
  isNavOpen: boolean;
  message: string;
  nextId: number;
};

function clamp(value: number, lowest: number, highest: number) {
  return Math.min(Math.max(value, lowest), highest);
}

export function yOf(minute: number) {
  const kept = clamp(minute, FIRST_MINUTE, LAST_MINUTE);
  return ((kept - FIRST_MINUTE) / 60) * HOUR_PX;
}

function stepsOf(pixels: number) {
  const minutes = (pixels / HOUR_PX) * 60;
  return minutes / SNAP;
}

export function minuteAt(y: number) {
  const minute = FIRST_MINUTE + Math.floor(stepsOf(y)) * SNAP;
  return clamp(minute, FIRST_MINUTE, LAST_MINUTE - SNAP);
}

function snapped(pixels: number) {
  return Math.round(stepsOf(pixels)) * SNAP;
}

export function timeSpanOf(event: AgendaEvent) {
  return `${clockOf(event.start)} to ${clockOf(event.end)}`;
}

function freeColumn(cluster: readonly Placed[], start: number) {
  const busy = cluster.filter((placed) => placed.event.end > start);
  const taken = new Set(busy.map((placed) => placed.column));
  let column = 0;
  while (taken.has(column)) {
    column += 1;
  }
  return column;
}

function byStartThenLongest(first: AgendaEvent, second: AgendaEvent) {
  if (first.start !== second.start) {
    return first.start - second.start;
  }
  return second.end - first.end;
}

function withColumns(cluster: readonly Placed[]) {
  const widest = Math.max(...cluster.map((placed) => placed.column));
  return cluster.map((placed) => ({ ...placed, columns: widest + 1 }));
}

/** Puts the events that overlap side by side, each group as wide as its busiest moment. */
export function layOut(events: readonly AgendaEvent[]) {
  const sorted = [...events].sort(byStartThenLongest);
  const clusters: Placed[][] = [];
  let clusterEnd = 0;
  for (const event of sorted) {
    if (event.start >= clusterEnd) {
      clusters.push([]);
    }
    const cluster = clusters[clusters.length - 1];
    const column = freeColumn(cluster, event.start);
    cluster.push({ event, column, columns: 1 });
    clusterEnd = Math.max(clusterEnd, event.end);
  }
  return clusters.flatMap(withColumns);
}

export function firstAgenda(): Agenda {
  return {
    view: 'week',
    day: TODAY,
    month: TODAY,
    events: FIRST_EVENTS.map((event, index) => ({ ...event, id: index + 1 })),
    shown: CALENDARS.map(() => true),
    open: null,
    drag: null,
    draft: null,
    isWriting: false,
    isNavOpen: false,
    message: '',
    nextId: 100,
  };
}

export function timeProblemOf(draft: Draft) {
  const start = minutesFrom(draft.start);
  const end = minutesFrom(draft.end);
  if (start === null || end === null) {
    return 'Type both times, such as 09:30';
  }
  const isOutside = start < FIRST_MINUTE || end > LAST_MINUTE;
  if (isOutside) {
    return 'This calendar runs from 07:00 to 21:00';
  }
  if (end <= start) {
    return 'The end has to come after the start';
  }
  return undefined;
}

export function titleProblemOf(draft: Draft) {
  if (draft.title.trim() === '') {
    return 'Give the event a title';
  }
  return undefined;
}

function eventOf(agenda: Agenda, id: number | null) {
  return agenda.events.find((event) => event.id === id);
}

export function weekOf(agenda: Agenda) {
  return daysFrom(weekStartOf(agenda.day), 7);
}

export function daysOf(agenda: Agenda) {
  if (agenda.view === 'day') {
    return [agenda.day];
  }
  return weekOf(agenda);
}

export function eventsOn(agenda: Agenda, day: number) {
  const events = agenda.events.filter((event) => {
    return event.day === day && agenda.shown[event.calendar];
  });
  return events.sort((first, second) => first.start - second.start);
}

/** The event being drawn on this day, or undefined. */
export function creatingOn(agenda: Agenda, day: number) {
  const { drag } = agenda;
  if (!drag || !drag.isMoving) {
    return undefined;
  }
  const isHere = drag.grip === 'create' && drag.event.day === day;
  if (!isHere) {
    return undefined;
  }
  return drag.event;
}

export function isDragged(agenda: Agenda, id: number) {
  const { drag } = agenda;
  if (!drag) {
    return false;
  }
  return drag.isMoving && drag.event.id === id;
}

export function countIn(agenda: Agenda, calendar: number) {
  const week = weekOf(agenda);
  const events = agenda.events.filter((event) => {
    return event.calendar === calendar && week.includes(event.day);
  });
  return events.length;
}

export function goTo(agenda: Agenda, day: number): Agenda {
  return { ...agenda, day, month: day, open: null, isNavOpen: false };
}

const DISTANCES: Record<View, number> = { week: 7, day: 1 };

export function step(agenda: Agenda, isNext: boolean) {
  const distance = DISTANCES[agenda.view];
  if (isNext) {
    return goTo(agenda, agenda.day + distance);
  }
  return goTo(agenda, agenda.day - distance);
}

export function stepMonth(agenda: Agenda, isNext: boolean): Agenda {
  if (isNext) {
    return { ...agenda, month: nextMonthOf(agenda.month) };
  }
  return { ...agenda, month: previousMonthOf(agenda.month) };
}

export function toggleCalendar(agenda: Agenda, calendar: number): Agenda {
  const shown = agenda.shown.map((isShown, index) => {
    if (index === calendar) {
      return !isShown;
    }
    return isShown;
  });
  return { ...agenda, shown };
}

export function pressEvent(
  agenda: Agenda,
  id: number,
  grip: Grip,
  from: Point
): Agenda {
  const event = eventOf(agenda, id);
  if (!event) {
    return agenda;
  }
  const drag = { grip, from, isMoving: false, event, origin: event };
  return { ...agenda, drag };
}

export function pressEmpty(
  agenda: Agenda,
  day: number,
  minute: number,
  from: Point
): Agenda {
  const event: AgendaEvent = {
    id: 0,
    title: '',
    calendar: 0,
    day,
    start: minute,
    end: minute + SNAP,
    place: '',
    guests: [],
  };
  const drag: Drag = {
    grip: 'create',
    from,
    isMoving: false,
    event,
    origin: event,
  };
  return { ...agenda, open: null, drag };
}

function createdBy(origin: AgendaEvent, minutes: number): AgendaEvent {
  const moved = origin.start + minutes;
  const reached = clamp(moved, FIRST_MINUTE, LAST_MINUTE);
  const start = Math.min(origin.start, reached);
  const end = Math.max(origin.end, reached);
  return { ...origin, start, end };
}

function resizedBy(origin: AgendaEvent, minutes: number): AgendaEvent {
  const shortest = origin.start + SNAP;
  const end = clamp(origin.end + minutes, shortest, LAST_MINUTE);
  return { ...origin, end };
}

function movedBy(origin: AgendaEvent, minutes: number): AgendaEvent {
  const length = origin.end - origin.start;
  const latest = LAST_MINUTE - length;
  const start = clamp(origin.start + minutes, FIRST_MINUTE, latest);
  return { ...origin, start, end: start + length };
}

function draggedBy(drag: Drag, minutes: number, days: number, week: number[]) {
  const { grip, origin } = drag;
  if (grip === 'create') {
    return createdBy(origin, minutes);
  }
  if (grip === 'resize') {
    return resizedBy(origin, minutes);
  }
  const first = week[0];
  const last = week[week.length - 1];
  const day = clamp(origin.day + days, first, last);
  return { ...movedBy(origin, minutes), day };
}

function replace(agenda: Agenda, event: AgendaEvent): Agenda {
  const events = agenda.events.map((kept) => {
    if (kept.id === event.id) {
      return event;
    }
    return kept;
  });
  return { ...agenda, events };
}

export function dragTo(agenda: Agenda, to: Point, dayWidth: number) {
  const { drag } = agenda;
  if (!drag) {
    return agenda;
  }
  const across = to.x - drag.from.x;
  const down = to.y - drag.from.y;
  const hasLeft = Math.hypot(across, down) > DRAG_SLACK_PX;
  const isMoving = drag.isMoving || hasLeft;
  if (!isMoving) {
    return agenda;
  }
  const minutes = snapped(down);
  const days = Math.round(across / Math.max(dayWidth, 1));
  const event = draggedBy(drag, minutes, days, daysOf(agenda));
  const dragged = { ...agenda, drag: { ...drag, isMoving, event } };
  return replace(dragged, event);
}

export function cancelDrag(agenda: Agenda): Agenda {
  if (!agenda.drag) {
    return agenda;
  }
  return replace({ ...agenda, drag: null }, agenda.drag.origin);
}

/** True when letting go of this drag leaves the event at another time or on another day. */
export function hasMoved({ grip, event, origin }: Drag) {
  if (grip === 'create') {
    return false;
  }
  const isSameDay = event.day === origin.day;
  const isSameStart = event.start === origin.start;
  const isSameEnd = event.end === origin.end;
  const isSame = isSameDay && isSameStart && isSameEnd;
  return !isSame;
}

function movedWords(event: AgendaEvent) {
  const day = shortDateOf(event.day);
  return `${event.title} is now on ${day} at ${clockOf(event.start)}`;
}

function endOf({ isMoving, event }: Drag) {
  if (isMoving) {
    return event.end;
  }
  return Math.min(event.start + USUAL_LENGTH, LAST_MINUTE);
}

export function release(agenda: Agenda): Agenda {
  const { drag } = agenda;
  if (!drag) {
    return agenda;
  }
  const released: Agenda = { ...agenda, drag: null };
  if (drag.grip === 'create') {
    const { day, start } = drag.event;
    return startDraft(released, day, start, endOf(drag));
  }
  if (!hasMoved(drag)) {
    return released;
  }
  return { ...released, message: movedWords(drag.event) };
}

export function restore(agenda: Agenda, event: AgendaEvent): Agenda {
  if (eventOf(agenda, event.id)) {
    return replace(agenda, event);
  }
  return { ...agenda, events: [...agenda.events, event] };
}

export function setOpen(agenda: Agenda, id: number, isOpen: boolean): Agenda {
  if (isOpen) {
    return { ...agenda, open: id };
  }
  if (agenda.open === id) {
    return { ...agenda, open: null };
  }
  return agenda;
}

export function nudge(
  agenda: Agenda,
  id: number,
  minutes: number,
  days: number
) {
  const origin = eventOf(agenda, id);
  if (!origin) {
    return agenda;
  }
  const day = origin.day + days;
  const event = { ...movedBy(origin, minutes), day };
  const nudged = replace({ ...agenda, message: movedWords(event) }, event);
  if (daysOf(agenda).includes(day)) {
    return nudged;
  }
  return goTo(nudged, day);
}

function startDraft(
  agenda: Agenda,
  day: number,
  start: number,
  end: number
): Agenda {
  const firstShown = agenda.shown.indexOf(true);
  const draft: Draft = {
    id: null,
    title: '',
    calendar: Math.max(firstShown, 0),
    day,
    start: clockOf(start),
    end: clockOf(end),
    place: '',
    hasTried: false,
  };
  return { ...agenda, open: null, isNavOpen: false, draft, isWriting: true };
}

export function startNew(agenda: Agenda) {
  return startDraft(agenda, agenda.day, 14 * 60, 15 * 60);
}

export function edit(agenda: Agenda, id: number): Agenda {
  const event = eventOf(agenda, id);
  if (!event) {
    return agenda;
  }
  const draft: Draft = {
    id,
    title: event.title,
    calendar: event.calendar,
    day: event.day,
    start: clockOf(event.start),
    end: clockOf(event.end),
    place: event.place,
    hasTried: false,
  };
  return { ...agenda, open: null, draft, isWriting: true };
}

export function changeDraft(agenda: Agenda, change: Partial<Draft>): Agenda {
  if (!agenda.draft) {
    return agenda;
  }
  return { ...agenda, draft: { ...agenda.draft, ...change } };
}

export function save(agenda: Agenda): Agenda {
  const { draft } = agenda;
  if (!draft) {
    return agenda;
  }
  const start = minutesFrom(draft.start);
  const end = minutesFrom(draft.end);
  const isUnreadable = start === null || end === null;
  const problem = timeProblemOf(draft) ?? titleProblemOf(draft);
  if (isUnreadable || problem) {
    return changeDraft(agenda, { hasTried: true });
  }
  const freshId = agenda.nextId + 1;
  const event: AgendaEvent = {
    id: draft.id ?? freshId,
    title: draft.title.trim(),
    calendar: draft.calendar,
    day: draft.day,
    start,
    end,
    place: draft.place.trim(),
    guests: eventOf(agenda, draft.id)?.guests ?? [],
  };
  const saved: Agenda = {
    ...agenda,
    nextId: freshId,
    shown: agenda.shown.with(event.calendar, true),
    message: `${event.title} saved for ${longDateOf(event.day)}`,
    isWriting: false,
  };
  return restore(goTo(saved, event.day), event);
}

export function deleteEvent(agenda: Agenda, event: AgendaEvent): Agenda {
  return {
    ...agenda,
    open: null,
    events: agenda.events.filter((kept) => kept.id !== event.id),
    message: `${event.title} deleted`,
  };
}
