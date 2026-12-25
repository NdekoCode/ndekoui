import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'resizable-01',
    source: 'ndeko',
    title: 'Mail in three panes',
    description:
      'Folders, messages and the open mail, each with its own limits.',
  },
  {
    name: 'resizable-02',
    source: 'ndeko',
    title: 'Code editor',
    description:
      'Files beside the code and an output panel below, nested in one layout.',
  },
  {
    name: 'resizable-03',
    source: 'ndeko',
    title: 'Translation desk',
    description:
      'A passage and its translation side by side, approved one at a time.',
  },
  {
    name: 'resizable-04',
    source: 'ndeko',
    title: 'Festival budget',
    description:
      'Drag the borders to split a budget and read the amounts as they change.',
  },
];
