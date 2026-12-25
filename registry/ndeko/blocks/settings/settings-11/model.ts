import type { Dispatch, SetStateAction } from 'react';

import type { Segment } from '@/registry/ndeko/ui/segments';

export type Channel = 'app' | 'email' | 'phone';

export const CHANNELS: readonly Channel[] = ['app', 'email', 'phone'];

export const CHANNEL_LABELS: Record<Channel, string> = {
  app: 'In the app',
  email: 'Email',
  phone: 'Phone',
};

export const SHORT_LABELS: Record<Channel, string> = {
  app: 'App',
  email: 'Email',
  phone: 'Phone',
};

export type Notice = {
  group: string;
  label: string;
  hint: string;
  isRequired?: boolean;
};

export const GROUPS = ['For you', 'Your projects', 'Account'];

export const NOTICES: readonly Notice[] = [
  {
    group: 'For you',
    label: 'Someone mentions you',
    hint: 'In a comment or a page',
  },
  {
    group: 'For you',
    label: 'A task is given to you',
    hint: 'Or taken back',
  },
  {
    group: 'For you',
    label: 'A reply to your comment',
    hint: 'In any project you follow',
  },
  {
    group: 'Your projects',
    label: 'A project changes status',
    hint: 'Started, paused or finished',
  },
  {
    group: 'Your projects',
    label: 'A due date is near',
    hint: 'The day before, at 9 in the morning',
  },
  {
    group: 'Your projects',
    label: 'A new file arrives',
    hint: 'One message for each hour',
  },
  {
    group: 'Account',
    label: 'Monthly summary',
    hint: 'On the first Monday',
  },
  {
    group: 'Account',
    label: 'A new device signs in',
    hint: 'Email stays on to keep your account safe',
    isRequired: true,
  },
];

export type Reach = 'none' | 'some' | 'all';

export type Preset = 'everything' | 'essentials' | 'quiet';

export const PRESETS: readonly Segment<Preset>[] = [
  { value: 'everything', label: 'Everything' },
  { value: 'essentials', label: 'Essentials' },
  { value: 'quiet', label: 'Only in the app' },
];

type Row = Record<Channel, boolean>;

type Grid = readonly Row[];

function rowOf(app: boolean, email: boolean, phone: boolean): Row {
  return { app, email, phone };
}

const PRESET_GRIDS: Record<Preset, Grid> = {
  everything: NOTICES.map(() => rowOf(true, true, true)),
  essentials: [
    rowOf(true, true, true),
    rowOf(true, true, true),
    rowOf(true, true, false),
    rowOf(true, false, false),
    rowOf(true, true, false),
    rowOf(true, false, false),
    rowOf(false, false, false),
    rowOf(true, true, false),
  ],
  quiet: [
    rowOf(true, false, false),
    rowOf(true, false, false),
    rowOf(true, false, false),
    rowOf(false, false, false),
    rowOf(true, false, false),
    rowOf(false, false, false),
    rowOf(false, false, false),
    rowOf(false, true, false),
  ],
};

export type Matrix = {
  grid: Grid;
  saved: Grid;
  isPaused: boolean;
  spoken: string;
};

export type MatrixProps = {
  matrix: Matrix;
  setMatrix: Dispatch<SetStateAction<Matrix>>;
};

const FIRST_GRID = PRESET_GRIDS.essentials.with(3, rowOf(true, true, false));

export const FIRST_MATRIX: Matrix = {
  grid: FIRST_GRID,
  saved: FIRST_GRID,
  isPaused: false,
  spoken: '',
};

function isSameGrid(one: Grid, other: Grid) {
  return one.every((row, index) =>
    CHANNELS.every((channel) => row[channel] === other[index][channel])
  );
}

function reachOf(states: readonly boolean[]): Reach {
  if (states.every(Boolean)) {
    return 'all';
  }
  if (states.some(Boolean)) {
    return 'some';
  }
  return 'none';
}

function isLocked(index: number, channel: Channel) {
  const isRequired = Boolean(NOTICES[index].isRequired);
  return isRequired && channel === 'email';
}

export function canChange(matrix: Matrix, index: number, channel: Channel) {
  const isOpen = !matrix.isPaused;
  return isOpen && !isLocked(index, channel);
}

export function toggleCell(
  matrix: Matrix,
  index: number,
  channel: Channel
): Matrix {
  if (isLocked(index, channel)) {
    return matrix;
  }
  const row = matrix.grid[index];
  const toggled = { ...row, [channel]: !row[channel] };
  return { ...matrix, grid: matrix.grid.with(index, toggled) };
}

export function columnReachOf(matrix: Matrix, channel: Channel) {
  const free = matrix.grid.filter((_, index) => !isLocked(index, channel));
  return reachOf(free.map((row) => row[channel]));
}

export function toggleColumn(matrix: Matrix, channel: Channel): Matrix {
  const isOn = columnReachOf(matrix, channel) !== 'all';
  const grid = matrix.grid.map((row, index) => {
    if (isLocked(index, channel)) {
      return row;
    }
    return { ...row, [channel]: isOn };
  });
  return { ...matrix, grid };
}

export function presetOf(matrix: Matrix): Preset | '' {
  const found = PRESETS.find(({ value }) =>
    isSameGrid(PRESET_GRIDS[value], matrix.grid)
  );
  return found?.value ?? '';
}

export function applyPreset(matrix: Matrix, preset: Preset): Matrix {
  const applied = PRESETS.find(({ value }) => value === preset);
  const grid = PRESET_GRIDS[preset];
  return { ...matrix, grid, spoken: `${applied?.label} applied` };
}

export function isChanged(matrix: Matrix) {
  return !isSameGrid(matrix.grid, matrix.saved);
}

export function save(matrix: Matrix): Matrix {
  return { ...matrix, saved: matrix.grid, spoken: 'Notifications saved' };
}

export function discard(matrix: Matrix): Matrix {
  return { ...matrix, grid: matrix.saved, spoken: 'Changes discarded' };
}

function isSilent(row: Row) {
  return reachOf(Object.values(row)) === 'none';
}

export function reachTextOf(matrix: Matrix) {
  const count = matrix.grid.filter(isSilent).length;
  if (matrix.isPaused) {
    return 'Everything is paused until you turn it on again';
  }
  if (count === 0) {
    return 'Every event reaches you somewhere';
  }
  if (count === 1) {
    return '1 event never reaches you';
  }
  return `${count} events never reach you`;
}
