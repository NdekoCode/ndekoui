import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'tour-01',
    source: 'ndeko',
    title: 'Spotlight tour',
    description:
      'Four stops that light one part of the screen at a time, with keys to move and a way to leave.',
  },
  {
    name: 'tour-02',
    source: 'ndeko',
    title: 'Getting started checklist',
    description:
      'First steps to open a shop, with the time left and a list you can hide and bring back.',
  },
  {
    name: 'tour-03',
    source: 'ndeko',
    title: 'Hint dots',
    description:
      'Small dots beside the fields that explain them once, then stay away until asked back.',
  },
  {
    name: 'tour-04',
    source: 'ndeko',
    title: 'What is new',
    description:
      'A button with an unread count that opens the latest changes, one page for each.',
  },
];
