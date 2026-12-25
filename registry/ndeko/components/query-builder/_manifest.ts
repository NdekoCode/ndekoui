import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'query-builder-01',
    source: 'ndeko',
    title: 'Nested rules',
    description:
      'Rules joined by and or or, with groups inside groups and the matching customers counted live.',
  },
  {
    name: 'query-builder-02',
    source: 'ndeko',
    title: 'Saved filters',
    description:
      'Filters kept as tabs, with a mark on the ones changed and a choice to save or go back.',
  },
  {
    name: 'query-builder-03',
    source: 'ndeko',
    title: 'Filter as a sentence',
    description:
      'A filter written as one sentence whose words open a short list of choices.',
  },
  {
    name: 'query-builder-04',
    source: 'ndeko',
    title: 'Segment with a count',
    description:
      'A group of customers with its size and its towns, ready to receive a letter.',
  },
];
