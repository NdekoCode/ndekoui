import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'data-grid-01',
    source: 'ndeko',
    title: 'Sort and resize',
    description:
      'Orders sorted by several columns at once, with edges to drag and a way back to the first layout.',
  },
  {
    name: 'data-grid-02',
    source: 'ndeko',
    title: 'Pinned column',
    description:
      'Depot load week by week, with the first column always in view and any week pinned beside it.',
  },
  {
    name: 'data-grid-03',
    source: 'ndeko',
    title: 'Selection and bulk actions',
    description:
      'Rows picked one by one or as a range, then changed together from a bar that can undo.',
  },
  {
    name: 'data-grid-04',
    source: 'ndeko',
    title: 'Inline cell editing',
    description:
      'A stock sheet edited in place, with arrow keys between cells and a message when a value is wrong.',
  },
  {
    name: 'data-grid-05',
    source: 'ndeko',
    title: 'Groups with totals',
    description:
      'Orders folded by status, region or owner, each group with its sum and its share of the total.',
  },
  {
    name: 'data-grid-06',
    source: 'ndeko',
    title: 'Columns shown and ordered',
    description:
      'Three saved views and a side panel to hide, show and reorder the columns.',
  },
  {
    name: 'data-grid-07',
    source: 'ndeko',
    title: 'Filters as chips',
    description:
      'Each filter reads as a short sentence you can flip, change or remove.',
  },
  {
    name: 'data-grid-08',
    source: 'ndeko',
    title: 'Long list by window',
    description:
      'Ten thousand rows of which only the ones in view are drawn, with a field to jump to any row.',
  },
];
