import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'avatar-generator-01',
    source: 'ndeko',
    title: 'Style and seed',
    description:
      'Any words draw an avatar in six styles, with a shuffle and the way back to the last ones.',
  },
  {
    name: 'avatar-generator-02',
    source: 'ndeko',
    title: 'Face builder',
    description:
      'Skin, hair, eyes, mouth and extras chosen on the face itself, with a surprise and an undo.',
  },
  {
    name: 'avatar-generator-03',
    source: 'ndeko',
    title: 'Team set from names',
    description:
      'One avatar for each name in the list, in one style, each redrawn on request.',
  },
  {
    name: 'avatar-generator-04',
    source: 'ndeko',
    title: 'Palette choice',
    description:
      'Six palettes and three shapes seen at once on four styles of avatar.',
  },
  {
    name: 'avatar-generator-05',
    source: 'ndeko',
    title: 'Export as SVG',
    description:
      'The size and the shape of the file, its code to copy and its download.',
  },
  {
    name: 'avatar-generator-06',
    source: 'ndeko',
    title: 'Avatar in a profile form',
    description:
      'An avatar picked from drawn ones or a photo uploaded, with the name checked before saving.',
  },
];
