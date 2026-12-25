import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'context-menu-01',
    source: 'ndeko',
    title: 'Files of a project',
    description:
      'Rename, duplicate, move or delete a file from a right press, with a way to undo.',
  },
  {
    name: 'context-menu-02',
    source: 'ndeko',
    title: 'Floor plan view',
    description:
      'Layers to show and a zoom to choose, from a press anywhere on the plan.',
  },
  {
    name: 'context-menu-03',
    source: 'ndeko',
    title: 'Chat messages',
    description: 'React, quote, pin or delete a message from its own menu.',
  },
  {
    name: 'context-menu-04',
    source: 'ndeko',
    title: 'Shift planner',
    description: 'Give a shift to somebody else or free it, day by day.',
  },
];
