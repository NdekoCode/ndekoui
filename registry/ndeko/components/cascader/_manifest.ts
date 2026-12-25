import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'cascader-01',
    source: 'ndeko',
    title: 'Columns in a popover',
    description:
      'A place chosen level by level, one column opening the next, with the full path in the field.',
  },
  {
    name: 'cascader-02',
    source: 'ndeko',
    title: 'Search by path',
    description:
      'Typing finds a place at any level and shows the whole path that leads to it.',
  },
  {
    name: 'cascader-03',
    source: 'ndeko',
    title: 'Several at once',
    description:
      'Whole regions or single towns ticked together, with the choice kept as removable tags.',
  },
  {
    name: 'cascader-04',
    source: 'ndeko',
    title: 'One panel that loads',
    description:
      'A narrow panel that goes one level deeper at a time, with loading and a retry.',
  },
];
