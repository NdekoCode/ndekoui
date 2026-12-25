const DAY_MS = 86_400_000;

/** Day 0 of the agenda, a Monday, counted in days from 1 January 1970. */
const FIRST_MONDAY = 20_773;

const WEEKDAY = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  timeZone: 'UTC',
});

const MONTH = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  timeZone: 'UTC',
});

function dateOf(day: number) {
  return new Date((day + FIRST_MONDAY) * DAY_MS);
}

export function dayOfMonth(day: number) {
  return dateOf(day).getUTCDate();
}

export function monthOf(day: number) {
  return dateOf(day).getUTCMonth();
}

export function weekStartOf(day: number) {
  return Math.floor(day / 7) * 7;
}

function weekdayNameOf(day: number) {
  return WEEKDAY.format(dateOf(day));
}

function monthNameOf(day: number) {
  return MONTH.format(dateOf(day));
}

export function shortWeekdayOf(day: number) {
  return weekdayNameOf(day).slice(0, 3);
}

export function monthTitleOf(day: number) {
  const year = dateOf(day).getUTCFullYear();
  return `${monthNameOf(day)} ${year}`;
}

export function shortDateOf(day: number) {
  const month = monthNameOf(day).slice(0, 3);
  return `${shortWeekdayOf(day)} ${dayOfMonth(day)} ${month}`;
}

export function longDateOf(day: number) {
  return `${weekdayNameOf(day)} ${dayOfMonth(day)} ${monthNameOf(day)}`;
}

function monthStartOf(day: number) {
  return day - dayOfMonth(day) + 1;
}

export function daysFrom(first: number, count: number) {
  return Array.from({ length: count }, (_, index) => first + index);
}

export function monthCellsOf(day: number) {
  const first = weekStartOf(monthStartOf(day));
  return daysFrom(first, 42);
}

export function nextMonthOf(day: number) {
  return monthStartOf(monthStartOf(day) + 31);
}

export function previousMonthOf(day: number) {
  return monthStartOf(monthStartOf(day) - 1);
}

export function clockOf(minutes: number) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
  const rest = String(minutes % 60).padStart(2, '0');
  return `${hours}:${rest}`;
}

/** The minutes since midnight, or null when the text is not a time. */
export function minutesFrom(clock: string) {
  const match = /^(\d{1,2}):(\d{2})/.exec(clock);
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const rest = Number(match[2]);
  const isReal = hours < 24 && rest < 60;
  if (!isReal) {
    return null;
  }
  return hours * 60 + rest;
}
