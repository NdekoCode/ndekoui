import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'command-palette-01',
    source: 'ndeko',
    title: 'Actions with shortcuts',
    description:
      'A dialog of actions grouped by purpose, each with the letter that runs it without the list.',
  },
  {
    name: 'command-palette-02',
    source: 'ndeko',
    title: 'Nested pages',
    description:
      'An order changed from the palette, one page per question, with a trail and a key to step back.',
  },
  {
    name: 'command-palette-03',
    source: 'ndeko',
    title: 'Recent and pinned',
    description:
      'Documents opened lately and the ones kept on top, each easy to pin or forget.',
  },
  {
    name: 'command-palette-04',
    source: 'ndeko',
    title: 'Results with a preview',
    description:
      'A product list beside its details, with a basket that fills without leaving the search.',
  },
  {
    name: 'command-palette-05',
    source: 'ndeko',
    title: 'Search or ask',
    description:
      'Handbooks searched by title, or asked a question that comes back with its source.',
  },
  {
    name: 'command-palette-06',
    source: 'ndeko',
    title: 'Inside a page',
    description:
      'A search field set in the page itself, narrowed by scopes that become chips.',
  },
];
