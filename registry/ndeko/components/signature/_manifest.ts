import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'signature-01',
    source: 'ndeko',
    title: 'Draw a signature',
    description:
      'Three pen weights, undo and clear, then the drawing saved or downloaded as SVG.',
  },
  {
    name: 'signature-02',
    source: 'ndeko',
    title: 'Type or draw',
    description:
      'A name in three handwritings or a drawing, adopted once the agreement is ticked.',
  },
  {
    name: 'signature-03',
    source: 'ndeko',
    title: 'Sign a document',
    description:
      'The signature is drawn in a dialog, placed on its line and sent with the agreement.',
  },
  {
    name: 'signature-04',
    source: 'ndeko',
    title: 'Initials in several places',
    description:
      'Initials placed on each part of a document, with the next open place one press away.',
  },
];
