import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'menubar-01',
    source: 'ndeko',
    title: 'Text page editor',
    description:
      'File, Edit and Format menus that change the page, with undo and redo.',
  },
  {
    name: 'menubar-02',
    source: 'ndeko',
    title: 'Shape editor',
    description: 'Arrange, colour and turn the selected shape from the menus.',
  },
  {
    name: 'menubar-03',
    source: 'ndeko',
    title: 'Tool loans table',
    description:
      'Choose the columns, the order and the rows shown from the View menu.',
  },
  {
    name: 'menubar-04',
    source: 'ndeko',
    title: 'Music player',
    description: 'Playback, queue and speed in a small bar above the song.',
  },
];
