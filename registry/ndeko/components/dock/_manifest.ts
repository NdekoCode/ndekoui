import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'dock-01',
    source: 'ndeko',
    title: 'Magnifying dock',
    description:
      'App tiles that grow under the pointer or the arrow keys and open a small window above.',
  },
  {
    name: 'dock-02',
    source: 'ndeko',
    title: 'Tool dock on a board',
    description:
      'Drawing tools with one letter each, placed over a board you can press to add shapes.',
  },
  {
    name: 'dock-03',
    source: 'ndeko',
    title: 'Tab dock for phones',
    description:
      'Four tabs around a create button that opens three choices above the bar.',
  },
  {
    name: 'dock-04',
    source: 'ndeko',
    title: 'Activity dock',
    description:
      'An upload, a focus timer and a call that each open in place from one bar.',
  },
];
