export type View = 'Overview' | 'Schedule' | 'Jobs';

export type JobStatus = 'On site' | 'Planned' | 'Done';

export type Job = {
  title: string;
  owner: string;
  status: JobStatus;
};

export const PRODUCT_NAME = 'Rowanfield';

export const PREVIEW_PASSWORD = 'Meadow2046';

export const CHECK_MS = 1000;

export const FIGURES = [
  { label: 'Jobs today', value: '18' },
  { label: 'On time', value: '94%' },
  { label: 'Quotes to send', value: '7' },
];

export const WEEK = [
  { day: 'Mon', share: 52 },
  { day: 'Tue', share: 68 },
  { day: 'Wed', share: 94 },
  { day: 'Thu', share: 74 },
  { day: 'Fri', share: 81 },
  { day: 'Sat', share: 34 },
  { day: 'Sun', share: 18 },
];

export const SHIFTS = [
  { crew: 'North crew', job: 'Boiler service', start: 4, length: 34 },
  { crew: 'Harbour crew', job: 'Roof survey', start: 22, length: 46 },
  { crew: 'Mill crew', job: 'Window fitting', start: 10, length: 58 },
  { crew: 'Night crew', job: 'Pump repair', start: 56, length: 38 },
  { crew: 'West crew', job: 'Meter change', start: 38, length: 30 },
];

export const JOBS: Job[] = [
  {
    title: 'Replace the pump at 4 Quarry Lane',
    owner: 'Ines Hallorand',
    status: 'On site',
  },
  {
    title: 'Survey the roof of the old mill',
    owner: 'Tomas Wrenbury',
    status: 'Planned',
  },
  {
    title: 'Fit six windows, Orchard House',
    owner: 'Adaeze Fennimore',
    status: 'On site',
  },
  {
    title: 'Yearly service, Harbour Road',
    owner: 'Piet Lomanck',
    status: 'Done',
  },
  {
    title: 'Quote for the school hall',
    owner: 'Ines Hallorand',
    status: 'Planned',
  },
];

export const VIEWS: View[] = ['Overview', 'Schedule', 'Jobs'];
