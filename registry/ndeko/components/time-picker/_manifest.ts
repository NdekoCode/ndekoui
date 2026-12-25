import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'time-picker-01',
    source: 'ndeko',
    title: 'Opening hours',
    description:
      'A week of hours with closed days, and one press for the same hours everywhere.',
  },
  {
    name: 'time-picker-02',
    source: 'ndeko',
    title: 'Hall booking',
    description: 'Pick a start and an end, and see what is already taken.',
  },
  {
    name: 'time-picker-03',
    source: 'ndeko',
    title: 'Medicine reminders',
    description: 'Several times a day, sorted, with the next one ahead.',
  },
  {
    name: 'time-picker-04',
    source: 'ndeko',
    title: 'Meeting across time zones',
    description: 'One time for everybody, with those it wakes up.',
  },
];
