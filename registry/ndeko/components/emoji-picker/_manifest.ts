import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'emoji-picker-01',
    source: 'ndeko',
    title: 'Picker beside a message',
    description:
      'A full picker with search, categories, recent picks and skin tones, writing into a message field.',
  },
  {
    name: 'emoji-picker-02',
    source: 'ndeko',
    title: 'Reaction bar',
    description:
      'Five quick reactions under a post, and one button that opens the whole picker in place.',
  },
  {
    name: 'emoji-picker-03',
    source: 'ndeko',
    title: 'Reactions on messages',
    description:
      'A conversation where each message takes reactions and shows who left them.',
  },
  {
    name: 'emoji-picker-04',
    source: 'ndeko',
    title: 'Page icon',
    description:
      'An emoji or a coloured icon for a page, picked by hand or at random, and easy to remove.',
  },
];
