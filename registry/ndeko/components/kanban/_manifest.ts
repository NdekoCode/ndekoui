import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'kanban-01',
    source: 'ndeko',
    title: 'Repair board',
    description:
      'Cards dragged between three columns, with a way to undo the last move.',
  },
  {
    name: 'kanban-02',
    source: 'ndeko',
    title: 'Lanes per cook',
    description:
      'Rows for people and columns for stages, so a move also hands the work over.',
  },
  {
    name: 'kanban-03',
    source: 'ndeko',
    title: 'Limits per column',
    description:
      'A full column refuses the card and says why, and its limit can change.',
  },
  {
    name: 'kanban-04',
    source: 'ndeko',
    title: 'Cards with a checklist',
    description:
      'Open a card for its steps and its note, then send it to Done.',
  },
  {
    name: 'kanban-05',
    source: 'ndeko',
    title: 'Folded columns',
    description:
      'Quiet columns fold into a strip and open when a card comes over them.',
  },
  {
    name: 'kanban-06',
    source: 'ndeko',
    title: 'Add in place',
    description:
      'Write a new card at the bottom of any column, one after the other.',
  },
  {
    name: 'kanban-07',
    source: 'ndeko',
    title: 'Move several at once',
    description:
      'Tick cards, then drag one of them or send them all with a button.',
  },
  {
    name: 'kanban-08',
    source: 'ndeko',
    title: 'Filter by person and label',
    description:
      'Narrow the board to some people or subjects without losing the order.',
  },
];
