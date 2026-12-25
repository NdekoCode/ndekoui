import type { Day, Energy, Habit, Mood } from './model';

export const HABITS: readonly Habit[] = [
  {
    kind: 'water',
    name: 'Water',
    unit: 'glasses',
    step: 1,
    target: 8,
    weekly: 6,
  },
  {
    kind: 'walk',
    name: 'Walk',
    unit: 'minutes',
    step: 10,
    target: 30,
    weekly: 5,
  },
  {
    kind: 'read',
    name: 'Read',
    unit: 'pages',
    step: 5,
    target: 20,
    weekly: 4,
  },
  {
    kind: 'stretch',
    name: 'Stretch',
    unit: 'minutes',
    step: 5,
    target: 10,
    weekly: 3,
  },
  {
    kind: 'screens',
    name: 'Evening without screens',
    unit: 'minutes',
    step: 15,
    target: 45,
    weekly: 4,
  },
];

function dayOf(
  name: string,
  date: number,
  amounts: readonly number[],
  sleep: number,
  mood: Mood,
  energy: Energy,
  note: string
): Day {
  return { name, date, amounts, sleep, mood, energy, note };
}

export const FIRST_DAYS: readonly Day[] = [
  dayOf('Tuesday', 3, [6, 20, 10, 0, 30], 6.5, 'Tired', 'Low', ''),
  dayOf('Wednesday', 4, [8, 30, 0, 10, 45], 7, 'Calm', 'Fair', ''),
  dayOf(
    'Thursday',
    5,
    [7, 0, 20, 0, 15],
    6,
    'Low',
    'Low',
    'Long day, late dinner.'
  ),
  dayOf('Friday', 6, [8, 40, 25, 0, 45], 7.5, 'Good', 'Fair', ''),
  dayOf(
    'Saturday',
    7,
    [5, 60, 40, 10, 60],
    8.5,
    'Bright',
    'High',
    'Market, then the lake.'
  ),
  dayOf('Sunday', 8, [8, 30, 30, 10, 45], 8, 'Calm', 'High', ''),
  dayOf('Monday', 9, [8, 20, 10, 0, 30], 7, 'Good', 'Fair', ''),
  dayOf(
    'Tuesday',
    10,
    [8, 30, 20, 10, 45],
    7.5,
    'Good',
    'Fair',
    'Walked home from work.'
  ),
  dayOf('Wednesday', 11, [9, 40, 0, 0, 45], 7, 'Calm', 'Fair', ''),
  dayOf('Thursday', 12, [8, 30, 20, 10, 60], 8, 'Good', 'High', ''),
  dayOf(
    'Friday',
    13,
    [6, 10, 25, 0, 0],
    6,
    'Tired',
    'Low',
    'Out with friends, worth it.'
  ),
  dayOf(
    'Saturday',
    14,
    [8, 70, 30, 10, 45],
    8.5,
    'Bright',
    'High',
    'First swim of the year.'
  ),
  dayOf('Sunday', 15, [8, 30, 20, 15, 60], 8, 'Calm', 'High', ''),
  {
    name: 'Monday',
    date: 16,
    amounts: [4, 20, 0, 10, 0],
    sleep: 7.5,
    mood: null,
    energy: 'Fair',
    note: '',
  },
];
