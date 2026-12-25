import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'scrollspy-01',
    source: 'ndeko',
    title: 'Table of contents',
    description:
      'A guide with its headings on the side, the current one marked as you read.',
  },
  {
    name: 'scrollspy-02',
    source: 'ndeko',
    title: 'Reading progress',
    description:
      'An article with a bar, the minutes left and a ring that leads back to the top.',
  },
  {
    name: 'scrollspy-03',
    source: 'ndeko',
    title: 'Section dots',
    description:
      'Full sections that settle one by one, with named dots to jump between them.',
  },
  {
    name: 'scrollspy-04',
    source: 'ndeko',
    title: 'Docs side list',
    description:
      'A long reference whose side list can be filtered and becomes a menu on a phone.',
  },
];
