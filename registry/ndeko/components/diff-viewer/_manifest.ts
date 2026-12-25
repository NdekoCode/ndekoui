import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'diff-viewer-01',
    source: 'ndeko',
    title: 'Side by side',
    description:
      'The two versions of a file next to each other, with buttons to go from change to change.',
  },
  {
    name: 'diff-viewer-02',
    source: 'ndeko',
    title: 'One column',
    description:
      'Changes in a single column, with the untouched lines folded until you ask for them.',
  },
  {
    name: 'diff-viewer-03',
    source: 'ndeko',
    title: 'Word by word',
    description:
      'A text whose changed words are accepted or refused one at a time, by button or by letter.',
  },
  {
    name: 'diff-viewer-04',
    source: 'ndeko',
    title: 'Files with comments',
    description:
      'A list of files to read and tick, with comments on any line that can be solved.',
  },
];
