import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'drawer-01',
    source: 'ndeko',
    title: 'Cafe order',
    description:
      'Review the drinks, change the amounts and pay without leaving the menu.',
  },
  {
    name: 'drawer-02',
    source: 'ndeko',
    title: 'Bike docks on a map',
    description:
      'A sheet with three heights: the nearest dock, the list, then everything.',
  },
  {
    name: 'drawer-03',
    source: 'ndeko',
    title: 'Stay filters',
    description:
      'Price, rooms and extras as a draft, applied only when you say so.',
  },
  {
    name: 'drawer-04',
    source: 'ndeko',
    title: 'Parcel problem',
    description: 'A report in short steps, with a way back and a confirmation.',
  },
];
