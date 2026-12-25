import type { CSSProperties, Dispatch, SetStateAction } from 'react';

import { FIRST_DAYS, HABITS } from './data';

export const WEEK = 7;

const HIGHEST_STEPS = 20;

export type HabitKind = 'water' | 'walk' | 'read' | 'stretch' | 'screens';

export type Habit = {
  kind: HabitKind;
  name: string;
  unit: string;
  step: number;
  target: number;
  weekly: number;
};

export type Mood = 'Bright' | 'Good' | 'Calm' | 'Low' | 'Tired';

export const MOODS: readonly Mood[] = [
  'Bright',
  'Good',
  'Calm',
  'Low',
  'Tired',
];

export type Energy = 'Low' | 'Fair' | 'High';

export const ENERGIES: readonly Energy[] = ['Low', 'Fair', 'High'];

export type Entry = {
  mood: Mood | null;
  sleep: number;
  energy: Energy;
  note: string;
};

export type Day = Entry & {
  name: string;
  date: number;
  amounts: readonly number[];
};

export type View = 'Day' | 'Trends' | 'Goals';

export const VIEWS: readonly View[] = ['Day', 'Trends', 'Goals'];

export type TrendBar = {
  date: number;
  name: string;
  value: string;
  share: number;
  isMet: boolean;
};

export type Journal = {
  days: readonly Day[];
  habits: readonly Habit[];
  selected: number;
  view: View;
  metric: number | null;
  draft: Entry;
  isEditing: boolean;
  error: string | null;
  spoken: string;
};

export type JournalProps = {
  journal: Journal;
  setJournal: Dispatch<SetStateAction<Journal>>;
};

const LAST_DAY = FIRST_DAYS.length - 1;

const FIRST_SHOWN = FIRST_DAYS.length - WEEK;

function entryOf({ mood, sleep, energy, note }: Entry): Entry {
  return { mood, sleep, energy, note };
}

export const FIRST_JOURNAL: Journal = {
  days: FIRST_DAYS,
  habits: HABITS,
  selected: LAST_DAY,
  view: 'Day',
  metric: null,
  draft: entryOf(FIRST_DAYS[LAST_DAY]),
  isEditing: true,
  error: null,
  spoken: '',
};

const SINGLE_UNITS: Record<string, string> = {
  glasses: 'glass',
  minutes: 'minute',
  pages: 'page',
  hours: 'hour',
};

function amountOf(value: number, unit: string) {
  if (value === 1) {
    return `${value} ${SINGLE_UNITS[unit]}`;
  }
  return `${value} ${unit}`;
}

export function amountTextOf(habit: Habit, amount: number) {
  return amountOf(amount, habit.unit);
}

function highestOf(habit: Habit) {
  return habit.step * HIGHEST_STEPS;
}

export function isHighest(habit: Habit) {
  return habit.target === highestOf(habit);
}

export function dayIn(journal: Journal) {
  return journal.days[journal.selected];
}

export function dayTitleOf(journal: Journal) {
  if (journal.selected === LAST_DAY) {
    return 'Today';
  }
  const { name, date } = dayIn(journal);
  return `${name} ${date} March`;
}

export function weekOf(journal: Journal) {
  return journal.days.slice(FIRST_SHOWN);
}

function opened(journal: Journal, selected: number): Journal {
  const draft = entryOf(journal.days[selected]);
  const next = {
    ...journal,
    selected,
    draft,
    isEditing: draft.mood === null,
    error: null,
  };
  return { ...next, spoken: dayTitleOf(next) };
}

export function withWeekDay(journal: Journal, place: number): Journal {
  const day = FIRST_SHOWN + place;
  if (day === journal.selected) {
    return journal;
  }
  return opened(journal, day);
}

function movedBy(journal: Journal, step: number): Journal {
  const place = journal.selected - FIRST_SHOWN;
  const after = Math.max(0, place + step);
  const next = Math.min(after, WEEK - 1);
  return withWeekDay(journal, next);
}

function isMet(day: Day, habits: readonly Habit[], habit: number) {
  return day.amounts[habit] >= habits[habit].target;
}

export function metCountOf(day: Day, habits: readonly Habit[]) {
  const met = habits.filter((_, habit) => isMet(day, habits, habit));
  return met.length;
}

export function hasMet(journal: Journal, habit: number) {
  return isMet(dayIn(journal), journal.habits, habit);
}

export function shareOf(journal: Journal, habit: number) {
  const { target } = journal.habits[habit];
  const share = dayIn(journal).amounts[habit] / target;
  return Math.min(share, 1);
}

function withDay(journal: Journal, changes: Partial<Day>): Journal {
  const days = journal.days.map((day, index) => {
    if (index === journal.selected) {
      return { ...day, ...changes };
    }
    return day;
  });
  return { ...journal, days };
}

export function withStep(
  journal: Journal,
  habit: number,
  direction: 1 | -1
): Journal {
  const { step, name } = journal.habits[habit];
  const amounts = dayIn(journal).amounts.map((amount, index) => {
    if (index !== habit) {
      return amount;
    }
    return Math.max(0, amount + step * direction);
  });
  const changed = withDay(journal, { amounts });
  const isReached = hasMet(changed, habit) && !hasMet(journal, habit);
  if (isReached) {
    return { ...changed, spoken: `${name} reached` };
  }
  return changed;
}

export function streakOf(journal: Journal, habit: number) {
  const marks = journal.days.map((day) => isMet(day, journal.habits, habit));
  const before = marks.slice(0, LAST_DAY);
  const run = LAST_DAY - 1 - before.lastIndexOf(false);
  if (marks[LAST_DAY]) {
    return run + 1;
  }
  return run;
}

export function weekMarksOf(journal: Journal, habit: number) {
  return weekOf(journal).map((day) => isMet(day, journal.habits, habit));
}

function withHabit(
  journal: Journal,
  place: number,
  changes: Partial<Habit>
): Journal {
  const habits = journal.habits.map((habit, index) => {
    if (index === place) {
      return { ...habit, ...changes };
    }
    return habit;
  });
  return { ...journal, habits };
}

export function withTargetStep(
  journal: Journal,
  place: number,
  direction: 1 | -1
): Journal {
  const habit = journal.habits[place];
  const wanted = habit.target + habit.step * direction;
  const raised = Math.max(habit.step, wanted);
  const target = Math.min(raised, highestOf(habit));
  const changed = withHabit(journal, place, { target });
  const goal = amountTextOf(habit, target);
  return { ...changed, spoken: `${habit.name}: ${goal} a day` };
}

export function withWeekly(
  journal: Journal,
  place: number,
  weekly: number
): Journal {
  return withHabit(journal, place, { weekly });
}

export function withDraft(journal: Journal, changes: Partial<Entry>): Journal {
  return { ...journal, draft: { ...journal.draft, ...changes } };
}

export function withSaved(journal: Journal): Journal {
  const { draft } = journal;
  if (draft.mood === null) {
    return { ...journal, error: 'Pick the word that fits best' };
  }
  const saved = withDay(journal, { ...draft, note: draft.note.trim() });
  return { ...saved, error: null, isEditing: false, spoken: 'Entry saved' };
}

export function withCancel(journal: Journal): Journal {
  return opened(journal, journal.selected);
}

function metricValueOf(day: Day, metric: number | null) {
  if (metric === null) {
    return day.sleep;
  }
  return day.amounts[metric];
}

function metricHabitOf(journal: Journal) {
  if (journal.metric === null) {
    return undefined;
  }
  return journal.habits[journal.metric];
}

export type Trend = {
  bars: readonly TrendBar[];
  average: string;
  change: string;
  target: number | undefined;
  targetShare: number;
};

function averageOf(values: readonly number[]) {
  const total = values.reduce((sum, value) => sum + value, 0);
  return total / values.length;
}

function changeTextOf(change: number) {
  const size = Math.abs(change);
  if (size < 0.05) {
    return 'Same as the 7 days before';
  }
  if (change > 0) {
    return `${size.toFixed(1)} more than the 7 days before`;
  }
  return `${size.toFixed(1)} less than the 7 days before`;
}

export function trendOf(journal: Journal): Trend {
  const { days, metric } = journal;
  const habit = metricHabitOf(journal);
  const unit = habit?.unit ?? 'hours';
  const target = habit?.target;
  const goal = target ?? 0;
  const values = days.map((day) => metricValueOf(day, metric));
  const ceiling = Math.max(1, goal, ...values);
  const now = averageOf(values.slice(FIRST_SHOWN));
  const before = averageOf(values.slice(FIRST_SHOWN - WEEK, FIRST_SHOWN));
  const bars = days.map((day, index) => {
    const value = values[index];
    return {
      date: day.date,
      name: day.name,
      value: amountOf(value, unit),
      share: value / ceiling,
      isMet: value >= goal,
    };
  });
  return {
    bars,
    average: `${now.toFixed(1)} ${unit}`,
    change: changeTextOf(now - before),
    target,
    targetShare: goal / ceiling,
  };
}

export function withKey(journal: Journal, key: string): Journal {
  if (key === '[') {
    return movedBy(journal, -1);
  }
  if (key === ']') {
    return movedBy(journal, 1);
  }
  const habit = Number(key) - 1;
  if (journal.habits[habit]) {
    return withStep(journal, habit, 1);
  }
  return journal;
}

export function streakTextOf(count: number) {
  if (count === 0) {
    return 'Starts again today';
  }
  if (count === 1) {
    return '1 day in a row';
  }
  return `${count} days in a row`;
}

export function fillOf(share: number): CSSProperties {
  return { transform: `scaleX(${share.toFixed(3)})` };
}
