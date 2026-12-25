export type Speaker = {
  name: string;
  color: string;
};

export type Line = {
  at: number;
  speaker: number;
  text: string;
};

export type Point = {
  at: number;
  text: string;
};

export type Task = {
  owner: number;
  text: string;
};

export type Talk = {
  title: string;
  lines: readonly Line[];
  summary: readonly Point[];
  actions: readonly Task[];
};

export type PastMeeting = {
  talk: Talk;
  when: string;
  seconds: number;
  done: number;
};

function line(at: number, speaker: number, text: string): Line {
  return { at, speaker, text };
}

function point(at: number, text: string): Point {
  return { at, text };
}

export const SPEAKERS: readonly Speaker[] = [
  {
    name: 'Ines Okoye',
    color: 'var(--series-1)',
  },
  {
    name: 'Tomas Lindqvist',
    color: 'var(--series-2)',
  },
  {
    name: 'Priya Raman',
    color: 'var(--series-3)',
  },
  {
    name: 'Jonah Weiss',
    color: 'var(--series-4)',
  },
];

export const HARVEST: Talk = {
  title: 'Harvest box planning',
  lines: [
    line(
      0,
      0,
      'Right, we have twenty minutes. I want to leave with a date for the first box.'
    ),
    line(
      8,
      1,
      'The growers can fill four hundred boxes by the ninth. After that the squash runs short.'
    ),
    line(
      19,
      2,
      'Four hundred is more than the waiting list. We have three hundred and twelve names today.'
    ),
    line(
      30,
      0,
      'So we open to the list first and keep the rest for the market stall.'
    ),
    line(
      39,
      3,
      'I need the final contents by Thursday, otherwise the printed card says the wrong thing.'
    ),
    line(
      50,
      1,
      'Thursday works if we drop the pears. They are the only item I cannot promise.'
    ),
    line(
      60,
      2,
      'Nobody asked for pears. People asked about swaps, eleven times last week.'
    ),
    line(
      71,
      0,
      'Let us allow one swap per box and see what that does to packing.'
    ),
    line(81, 3, 'One swap is fine. Two would need a second packing table.'),
    line(
      91,
      1,
      'I will ask the depot about the table anyway, it is cheaper to book now.'
    ),
    line(
      103,
      2,
      'And I will write to the list on Friday, with the date and the swap rule.'
    ),
    line(
      114,
      0,
      'Good. First box leaves on the ninth, one swap each, no pears.'
    ),
  ],
  summary: [
    point(8, 'The first boxes leave on the ninth, up to four hundred of them.'),
    point(
      30,
      'The waiting list orders first, the rest goes to the market stall.'
    ),
    point(50, 'Pears are out, because supply cannot be promised.'),
    point(71, 'Each customer may swap one item per box.'),
  ],
  actions: [
    { owner: 1, text: 'Confirm the final contents by Thursday' },
    { owner: 3, text: 'Print the card once the contents are fixed' },
    { owner: 1, text: 'Ask the depot about a second packing table' },
    { owner: 2, text: 'Write to the waiting list on Friday' },
  ],
};

const SIGNAGE: Talk = {
  title: 'Signs for the new depot',
  lines: [
    line(
      0,
      3,
      'I walked the route a driver takes. There are two places where people turn wrong.'
    ),
    line(12, 0, 'The bridge and the second gate?'),
    line(17, 3, 'Those two. The sign at the bridge faces the wrong lane.'),
    line(
      26,
      1,
      'Turning it costs nothing. A new one at the gate takes three weeks.'
    ),
    line(
      37,
      0,
      'Turn the first one now, order the second, and tell the drivers today.'
    ),
  ],
  summary: [
    point(0, 'Drivers turn wrong at the bridge and at the second gate.'),
    point(
      26,
      'The bridge sign can be turned now, the gate needs a new one in three weeks.'
    ),
  ],
  actions: [
    { owner: 1, text: 'Turn the bridge sign' },
    { owner: 3, text: 'Order the sign for the second gate' },
    { owner: 0, text: 'Send the drivers a note' },
  ],
};

const REFUNDS: Talk = {
  title: 'Refund wording review',
  lines: [
    line(0, 2, 'The refund page answers the wrong question first.'),
    line(9, 0, 'People want to know how long it takes.'),
    line(14, 2, 'Exactly, and we say that in the fourth paragraph.'),
    line(23, 3, 'Move it up. Five working days, first sentence.'),
    line(32, 2, 'I will rewrite it and show it to support before it goes out.'),
  ],
  summary: [
    point(0, 'The page hides how long a refund takes.'),
    point(23, 'The first sentence will say five working days.'),
  ],
  actions: [
    { owner: 2, text: 'Rewrite the refund page' },
    { owner: 2, text: 'Show the draft to the support team' },
  ],
};

export const WALKTHROUGH: Talk = {
  title: 'New recording',
  lines: [
    line(1, 0, 'Can everyone hear me? Good, let us start with the van.'),
    line(
      8,
      3,
      'It passed the inspection. The left door still sticks in the cold.'
    ),
    line(17, 1, 'I can look at the door on Monday morning.'),
    line(25, 0, 'Do that before the first round, please.'),
    line(
      33,
      2,
      'While it is in, could we measure the shelves? The new crates are taller.'
    ),
    line(43, 1, 'Sure, I will send you the height the same day.'),
  ],
  summary: [
    point(8, 'The van passed its inspection, the left door sticks.'),
    point(33, 'The shelves need measuring for the taller crates.'),
  ],
  actions: [
    { owner: 1, text: 'Fix the van door on Monday' },
    { owner: 1, text: 'Send Priya the shelf height' },
  ],
};

export const PAST_MEETINGS: readonly PastMeeting[] = [
  {
    talk: SIGNAGE,
    when: 'Yesterday, 14:00',
    seconds: 52,
    done: 1,
  },
  {
    talk: REFUNDS,
    when: 'Monday, 10:30',
    seconds: 44,
    done: 2,
  },
];
