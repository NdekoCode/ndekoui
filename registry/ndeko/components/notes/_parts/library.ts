export const CARD =
  'bg-card hairline-ring ring-border rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

export const ENTER =
  'transition-[opacity,translate] duration-200 ease-(--ease-out-strong) starting:translate-y-1 starting:opacity-0 motion-reduce:transition-opacity motion-reduce:starting:translate-y-0';

export type Note = {
  id: string;
  title: string;
  body: string;
  tags: readonly string[];
  edited: string;
};

export const NOTES: readonly Note[] = [
  {
    id: 'harvest',
    title: 'Harvest week plan',
    body: 'Start with the lower terrace on Monday. Two crews of four, one van.\n\nCrates arrive at 7:30. Weigh before loading, then log the totals by row.',
    tags: ['Planning', 'Farm'],
    edited: 'Today, 09:12',
  },
  {
    id: 'interview',
    title: 'Interview with Noor',
    body: 'Noor wants fewer screens between a booking and its receipt.\n\nAsked twice for a way to resend the receipt from the phone.',
    tags: ['Research'],
    edited: 'Today, 08:40',
  },
  {
    id: 'onboarding',
    title: 'Onboarding script',
    body: 'Open with the empty workspace. Create one project together before any setting.\n\nLeave the import for the second call.',
    tags: ['Research', 'Planning'],
    edited: 'Yesterday',
  },
  {
    id: 'bread',
    title: 'Rye bread, third try',
    body: 'Hydration at 78 percent. Longer proof, 14 hours in the cold.\n\nThe crust held. Next time, more salt.',
    tags: ['Home'],
    edited: 'Yesterday',
  },
  {
    id: 'budget',
    title: 'Workshop budget',
    body: 'Room 420, lunch 310, printing 65. That leaves 205 for travel.\n\nAsk Ilan about the train passes.',
    tags: ['Planning'],
    edited: 'Mon 14 Dec',
  },
  {
    id: 'reading',
    title: 'Reading list',
    body: 'Three books on soil, one on type design.\n\nReturn the soil atlas before the 20th.',
    tags: ['Home'],
    edited: 'Fri 11 Dec',
  },
  {
    id: 'rotation',
    title: 'Crop rotation',
    body: 'Beans after rye on plots 2 and 5. Leave plot 3 to rest.\n\nOrder clover seed in January.',
    tags: ['Farm'],
    edited: 'Wed 9 Dec',
  },
];
