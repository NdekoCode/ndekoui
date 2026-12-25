import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'questionnaire-01',
    source: 'ndeko',
    title: 'One question at a time',
    description:
      'One question per screen, answered with a letter, with a way back and a thank you at the end.',
  },
  {
    name: 'questionnaire-02',
    source: 'ndeko',
    title: 'Scale with reasons',
    description:
      'A score from zero to ten, then the reasons that fit the score.',
  },
  {
    name: 'questionnaire-03',
    source: 'ndeko',
    title: 'Agreement matrix',
    description:
      'Several statements rated on the same five steps, laid out as cards on a phone.',
  },
  {
    name: 'questionnaire-04',
    source: 'ndeko',
    title: 'Ranking by drag',
    description:
      'Things put in order of preference, by dragging or from the keyboard.',
  },
  {
    name: 'questionnaire-05',
    source: 'ndeko',
    title: 'Branching finder',
    description:
      'Each answer decides the next question, and the trail lets you change an earlier one.',
  },
  {
    name: 'questionnaire-06',
    source: 'ndeko',
    title: 'Review of the answers',
    description:
      'Every answer on one page before sending, each open to a correction in place.',
  },
];
