import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'phone-input-01',
    source: 'ndeko',
    title: 'Confirm a number',
    description: 'Type a number, receive a code and correct either one.',
  },
  {
    name: 'phone-input-02',
    source: 'ndeko',
    title: 'Emergency contacts',
    description:
      'Who to call on a hike, with a limit and a check on every number.',
  },
  {
    name: 'phone-input-03',
    source: 'ndeko',
    title: 'Text reminders',
    description:
      'The country picks the language, and the text is shown before you save.',
  },
  {
    name: 'phone-input-04',
    source: 'ndeko',
    title: 'Call me back',
    description: 'Leave a number and follow the call through its stages.',
  },
];
