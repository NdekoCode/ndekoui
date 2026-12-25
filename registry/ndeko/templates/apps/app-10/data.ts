import type { Block, Chat, Document } from './model';

export const APP_NAME = 'Draftmill';

export const PROJECTS = [
  {
    name: 'Harbour museum relaunch',
    otherTitle: 'A museum you can hear from the quay',
    steps: [
      'Confirm the opening weekend with the harbour office',
      'Record the three foghorn stories before the end of January',
      'Print the floor plan at A2 for the entrance',
    ],
  },
  {
    name: 'Winter menu',
    otherTitle: 'Six plates for cold evenings',
    steps: [
      'Taste the smoked beet broth with the evening team',
      'Ask the mill for a price on forty kilos of rye',
      'Photograph the plates in daylight',
    ],
  },
  {
    name: 'Field guide app',
    otherTitle: 'Name the bird before it leaves',
    steps: [
      'Test the sound match with ten recordings from the marsh',
      'Write the text shown when there is no signal',
      'Invite five walkers to a first outing',
    ],
  },
];

export const FILES = [
  {
    id: 1,
    project: 0,
    name: 'visitor-interviews.txt',
    note: '14 interviews, 38 KB',
  },
  { id: 2, project: 0, name: 'floor-plan-v4.pdf', note: '2 pages, 1.1 MB' },
  { id: 3, project: 0, name: 'budget-relaunch.csv', note: '62 rows, 9 KB' },
  { id: 4, project: 1, name: 'supplier-prices.csv', note: '118 rows, 16 KB' },
  { id: 5, project: 1, name: 'last-winter-notes.txt', note: '6 pages, 21 KB' },
  { id: 6, project: 2, name: 'species-list.csv', note: '240 rows, 44 KB' },
  { id: 7, project: 2, name: 'outing-notes.txt', note: '9 pages, 30 KB' },
  { id: 8, project: 2, name: 'screens-sketch.pdf', note: '7 pages, 3.2 MB' },
];

export const MODELS = [
  {
    id: 'ostrel-large',
    name: 'Ostrel Large',
    note: 'Careful with long documents',
    wordsPerBeat: 1,
  },
  {
    id: 'ostrel-quick',
    name: 'Ostrel Quick',
    note: 'Fast answers and small edits',
    wordsPerBeat: 3,
  },
  {
    id: 'ferrule-reason',
    name: 'Ferrule Reason',
    note: 'Plans before it writes',
    wordsPerBeat: 2,
  },
];

export const SUGGESTIONS = [
  'Make it shorter',
  'Add a checklist of next steps',
  'Suggest another title',
];

function documentOf(blocks: Block[]): Document {
  return { versions: [blocks], place: 0 };
}

// NOTE: one page for each project, in the order of PROJECTS.
export const STARTING_DOCUMENTS: Document[] = [
  documentOf([
    { kind: 'heading', text: 'The harbour museum opens again in spring' },
    {
      kind: 'text',
      text: 'After two winters of repairs, the old customs house is ready for visitors. The new rooms follow the path of a single crate, from the ship to the shop.',
    },
    { kind: 'heading', text: 'What visitors asked for' },
    {
      kind: 'text',
      text: 'People told us they wanted fewer panels and more voices. Every room now has one story you listen to, told by someone who worked on the quay.',
    },
    {
      kind: 'text',
      text: 'Families asked for a place to sit. The rope loft has benches, a low table and a window over the water.',
    },
    { kind: 'heading', text: 'The opening weekend' },
    {
      kind: 'text',
      text: 'Doors open on a Saturday at ten. Entry is free for the first two days, and the ferry stops at the museum pier every half hour.',
    },
  ]),
  documentOf([
    { kind: 'heading', text: 'Winter menu, first draft' },
    {
      kind: 'text',
      text: 'Six plates, all cooked on the stove or in the bread oven. The list stays short so the kitchen can change one plate a week.',
    },
    { kind: 'heading', text: 'What we keep from last winter' },
    {
      kind: 'text',
      text: 'The smoked beet broth sold out on most evenings. We keep it, with rye crumbs in place of the cream.',
    },
  ]),
  documentOf([
    { kind: 'heading', text: 'Field guide, what the first version does' },
    {
      kind: 'text',
      text: 'You point the phone at a sound and the guide proposes three birds. Each one comes with a drawing and the call to compare.',
    },
    { kind: 'heading', text: 'When there is no signal' },
    {
      kind: 'text',
      text: 'The marsh has almost no coverage. The guide keeps the 240 local species on the phone and syncs the sightings later.',
    },
  ]),
];

export const STARTING_CHATS: Chat[] = [
  {
    id: 1,
    project: 0,
    title: 'Relaunch announcement',
    turns: [
      {
        author: 'person',
        text: 'Write the announcement for the reopening. Use the interviews, and keep it warm but plain.',
        quote: null,
        files: [1],
      },
      {
        author: 'model',
        text: 'I wrote a first announcement in the canvas. It opens with the repairs, then uses what visitors said in the interviews, and ends with the opening weekend. The prices were not in your files, so I left them out.',
        version: 1,
      },
    ],
  },
  {
    id: 2,
    project: 0,
    title: 'Budget questions',
    turns: [
      {
        author: 'person',
        text: 'Which line grew the most since the last plan?',
        quote: null,
        files: [3],
      },
      {
        author: 'model',
        text: 'Sound equipment. It went from 6 to 11 of the 62 lines, because every room now has a listening point.',
      },
    ],
  },
  {
    id: 3,
    project: 1,
    title: 'Six plates',
    turns: [
      {
        author: 'person',
        text: 'Draft the winter menu note for the team.',
        quote: null,
        files: [5],
      },
      {
        author: 'model',
        text: "The note is in the canvas. I kept the beet broth because last winter's notes mention it on most evenings.",
      },
    ],
  },
  {
    id: 4,
    project: 2,
    title: 'First version scope',
    turns: [
      {
        author: 'person',
        text: 'Describe the first version in one page.',
        quote: null,
        files: [6, 7],
      },
      {
        author: 'model',
        text: 'Done, in the canvas. The outing notes mention lost signal nine times, so it has its own section.',
      },
    ],
  },
];
