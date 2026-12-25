import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'assistant-01',
    source: 'ndeko',
    title: 'Assistant that folds away',
    description:
      'A panel over the page that folds into a button and counts the replies you missed.',
  },
  {
    name: 'assistant-02',
    source: 'ndeko',
    title: 'Suggestions for the page',
    description:
      'Questions that change with the page you are on, each with its answer.',
  },
  {
    name: 'assistant-03',
    source: 'ndeko',
    title: 'Meeting notes',
    description:
      'Record a meeting, then read the decisions and actions next to what was said.',
  },
  {
    name: 'assistant-04',
    source: 'ndeko',
    title: 'Email draft',
    description:
      'A reply rewritten by tone and length that keeps your own changes, with time to take it back.',
  },
  {
    name: 'assistant-05',
    source: 'ndeko',
    title: 'Form from a sentence',
    description:
      'One sentence fills the form, and each field waits for you to confirm it.',
  },
  {
    name: 'assistant-06',
    source: 'ndeko',
    title: 'Ask the table',
    description:
      'A question becomes filters you can see, remove one by one or undo.',
  },
  {
    name: 'assistant-07',
    source: 'ndeko',
    title: 'Find a time',
    description:
      'Free moments worked out from the day, shown in the calendar before you book.',
  },
  {
    name: 'assistant-08',
    source: 'ndeko',
    title: 'What it remembers',
    description:
      'The facts kept about you, to edit, forget, bring back or pause.',
  },
  {
    name: 'assistant-09',
    source: 'ndeko',
    title: 'Ask a document',
    description: 'Answers that name their page and open it on the right line.',
  },
  {
    name: 'assistant-10',
    source: 'ndeko',
    title: 'Homes in the chat',
    description:
      'Cards to save or visit inside a conversation, narrowed by short replies.',
  },
  {
    name: 'assistant-11',
    source: 'ndeko',
    title: 'Permission in the chat',
    description:
      'The assistant asks before it reads or sends, once or for the whole chat.',
  },
  {
    name: 'assistant-12',
    source: 'ndeko',
    title: 'Hand over to a person',
    description:
      'A queue, a summary the person reads first, and a way back to the assistant.',
  },
];
