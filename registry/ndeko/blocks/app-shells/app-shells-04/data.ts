import type { View } from './model';

export type DeskItem = {
  id: number;
  view: View;
  title: string;
  person: string;
  time: string;
};

export const TEAM = 'Pinecrest Desk';

export const FIRST_ITEMS: readonly DeskItem[] = [
  {
    id: 1,
    view: 'unassigned',
    title: 'The export stops at row 500',
    person: 'Noor Halabi',
    time: '9:42',
  },
  {
    id: 2,
    view: 'unassigned',
    title: 'Can two people share a seat',
    person: 'Teo Marchetti',
    time: '9:15',
  },
  {
    id: 3,
    view: 'unassigned',
    title: 'Invoice sent to an old address',
    person: 'Ines Okafor',
    time: '8:58',
  },
  {
    id: 4,
    view: 'unassigned',
    title: 'Dark mode on the printed report',
    person: 'Joss Lindqvist',
    time: 'Tue',
  },
  {
    id: 5,
    view: 'mine',
    title: 'Moving 12 projects to a new team',
    person: 'Mara Delacroix',
    time: '9:30',
  },
  {
    id: 6,
    view: 'mine',
    title: 'Webhook answers twice',
    person: 'Kofi Brandt',
    time: 'Tue',
  },
  {
    id: 7,
    view: 'waiting',
    title: 'Asked for the browser version',
    person: 'Lena Sorokin',
    time: 'Mon',
  },
  {
    id: 8,
    view: 'waiting',
    title: 'Sent the steps to reset a key',
    person: 'Ravi Castellan',
    time: 'Mon',
  },
  {
    id: 9,
    view: 'solved',
    title: 'Language of the weekly email',
    person: 'Pia Nakagawa',
    time: 'Fri',
  },
  {
    id: 10,
    view: 'active',
    title: 'Lumen Bakery, 14 seats',
    person: 'Noor Halabi',
    time: 'Since March',
  },
  {
    id: 11,
    view: 'active',
    title: 'Fieldnote Press, 8 seats',
    person: 'Kofi Brandt',
    time: 'Since June',
  },
  {
    id: 12,
    view: 'active',
    title: 'Oster Cycles, 31 seats',
    person: 'Mara Delacroix',
    time: 'Since May',
  },
  {
    id: 13,
    view: 'trials',
    title: 'Quill and Reed, 3 seats',
    person: 'Teo Marchetti',
    time: '6 days left',
  },
  {
    id: 14,
    view: 'trials',
    title: 'Saltmarsh Studio, 5 seats',
    person: 'Pia Nakagawa',
    time: '2 days left',
  },
  {
    id: 15,
    view: 'renewals',
    title: 'Harrow Gardens, 9 seats',
    person: 'Ines Okafor',
    time: '4 January',
  },
  {
    id: 16,
    view: 'weekly',
    title: 'Time to a first answer',
    person: 'Sent to 6 people',
    time: 'Monday',
  },
  {
    id: 17,
    view: 'weekly',
    title: 'Questions by topic',
    person: 'Sent to 4 people',
    time: 'Monday',
  },
  {
    id: 18,
    view: 'monthly',
    title: 'What people ask most',
    person: 'Sent to 11 people',
    time: '1 December',
  },
];
