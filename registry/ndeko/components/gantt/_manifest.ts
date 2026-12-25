import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'gantt-01',
    source: 'ndeko',
    title: 'Days, weeks or months',
    description: 'The same plan at three scales, with today marked on it.',
  },
  {
    name: 'gantt-02',
    source: 'ndeko',
    title: 'Steps that depend',
    description:
      'Arrows between the steps, and a push that keeps them in order.',
  },
  {
    name: 'gantt-03',
    source: 'ndeko',
    title: 'Move and stretch',
    description: 'Drag the bars, see who is booked twice and undo any change.',
  },
  {
    name: 'gantt-04',
    source: 'ndeko',
    title: 'Progress and milestones',
    description:
      'Update the progress of a bar and see which milestones are at risk.',
  },
];
