import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'sortable-01',
    source: 'ndeko',
    title: 'Song queue',
    description: 'Reorder what plays next and undo the last move.',
  },
  {
    name: 'sortable-02',
    source: 'ndeko',
    title: 'Bakery dashboard',
    description: 'Tiles in a grid that you arrange, hide and bring back.',
  },
  {
    name: 'sortable-03',
    source: 'ndeko',
    title: 'On-call order',
    description:
      'Who is called first at night, with a save step before it applies.',
  },
  {
    name: 'sortable-04',
    source: 'ndeko',
    title: 'Delivery round',
    description: 'The order of the stops redraws the route on the map.',
  },
];
