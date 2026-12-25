import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'trace-01',
    source: 'ndeko',
    title: 'Waterfall of spans',
    description:
      'One order followed through four services, with branches to fold and the time each step spends itself.',
  },
  {
    name: 'trace-02',
    source: 'ndeko',
    title: 'Agent run',
    description:
      'The steps of an agent as a tree, with what each one received and returned.',
  },
  {
    name: 'trace-03',
    source: 'ndeko',
    title: 'Live log',
    description:
      'Lines that keep arriving, filtered by level or by word, with a pause and the detail of each line.',
  },
  {
    name: 'trace-04',
    source: 'ndeko',
    title: 'Status by day',
    description:
      'Sixty days of each service as bars, with what went wrong on the day you point at.',
  },
  {
    name: 'trace-05',
    source: 'ndeko',
    title: 'Incident timeline',
    description:
      'Notes and public updates in order, with a form that adds one and moves the stage.',
  },
  {
    name: 'trace-06',
    source: 'ndeko',
    title: 'Two runs compared',
    description:
      'The same work done twice, step by step, with what got faster, slower, new or gone.',
  },
];
