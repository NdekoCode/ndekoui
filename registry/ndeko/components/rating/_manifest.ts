import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'rating-01',
    source: 'ndeko',
    title: 'Review of a stay',
    description:
      'One mark per part of the stay and the average that comes out.',
  },
  {
    name: 'rating-02',
    source: 'ndeko',
    title: 'Delivery rating',
    description:
      'A low mark asks for a reason, a high one offers a word of thanks.',
  },
  {
    name: 'rating-03',
    source: 'ndeko',
    title: 'Reading shelf',
    description: 'Books with half marks and a filter on the best ones.',
  },
  {
    name: 'rating-04',
    source: 'ndeko',
    title: 'Skill review',
    description:
      'Your own mark next to the one of your lead, with the gaps shown.',
  },
];
