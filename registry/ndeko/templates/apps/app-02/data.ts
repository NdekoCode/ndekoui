export type BlockKind = 'text' | 'heading' | 'todo' | 'bullet';

export type FirstBlock = {
  kind: BlockKind;
  text: string;
  isDone: boolean;
};

export type FirstNote = {
  folder: number | null;
  title: string;
  edited: string;
  tags: readonly string[];
  isPinned: boolean;
  isTrashed: boolean;
  blocks: readonly FirstBlock[];
};

type FirstFolder = {
  id: number;
  name: string;
};

function block(kind: BlockKind, words: string): FirstBlock {
  return { kind, text: words, isDone: false };
}

function heading(words: string) {
  return block('heading', words);
}

function text(words: string) {
  return block('text', words);
}

function bullet(words: string) {
  return block('bullet', words);
}

function todo(words: string) {
  return block('todo', words);
}

function done(words: string): FirstBlock {
  return { kind: 'todo', text: words, isDone: true };
}

export const FIRST_FOLDERS: readonly FirstFolder[] = [
  { id: 1, name: 'Greenhouse build' },
  { id: 2, name: 'Recipes' },
  { id: 3, name: 'Reading' },
  { id: 4, name: 'Someday' },
];

export const FIRST_NOTES: readonly FirstNote[] = [
  {
    folder: 1,
    title: 'Greenhouse, week three',
    edited: 'Today, 09:12',
    tags: ['build', 'garden'],
    isPinned: true,
    isTrashed: false,
    blocks: [
      text(
        'The frame is up and square to within four millimetres. The north wall still needs its brace before the glass goes in.'
      ),
      heading('Before Saturday'),
      done('Order the last six panes'),
      done('Borrow the long level from Maren'),
      todo('Treat the cut ends of the cedar'),
      todo('Dig the drain along the path side'),
      todo('Ask about delivery to the back gate'),
      heading('Measurements to keep'),
      bullet('Bench height: 86 cm, so the watering can fits under it'),
      bullet('Door opening: 78 cm, wide enough for the barrow'),
      bullet('Roof pitch: 32 degrees'),
    ],
  },
  {
    folder: 2,
    title: 'Plum tart that worked',
    edited: 'Yesterday',
    tags: ['baking'],
    isPinned: false,
    isTrashed: false,
    blocks: [
      text(
        'Third attempt, and the base stayed crisp. The trick was baking it blind for longer.'
      ),
      heading('Shopping'),
      todo('900 g plums, not too ripe'),
      todo('Ground almonds'),
      done('Butter'),
      heading('Method'),
      bullet('Rest the dough for an hour in the cold'),
      bullet('Bake blind for 22 minutes, then almonds, then fruit'),
    ],
  },
  {
    folder: 1,
    title: 'Questions for the glazier',
    edited: 'Yesterday',
    tags: ['build'],
    isPinned: false,
    isTrashed: false,
    blocks: [
      bullet('Is toughened glass needed below knee height?'),
      bullet('Who carries the panes from the road?'),
      bullet('What happens if one arrives chipped?'),
    ],
  },
  {
    folder: 3,
    title: 'The Salt Path Atlas, chapter 4',
    edited: 'Monday',
    tags: ['books', 'quotes'],
    isPinned: false,
    isTrashed: false,
    blocks: [
      text('The author maps a coast by the names people stopped using for it.'),
      heading('Worth keeping'),
      text('A map is a promise that somebody walked there first.'),
    ],
  },
  {
    folder: null,
    title: 'Call with Maren',
    edited: 'Monday',
    tags: ['people'],
    isPinned: false,
    isTrashed: false,
    blocks: [
      text(
        'Moving in the spring. Wants the old workbench if we do not need it.'
      ),
      todo('Measure the workbench'),
      todo('Send the photo of the vice'),
    ],
  },
  {
    folder: 4,
    title: 'Night train ideas',
    edited: '12 November',
    tags: ['travel'],
    isPinned: false,
    isTrashed: false,
    blocks: [
      bullet('Two nights, one bag, no flights'),
      bullet('Leave on a Thursday so the weekend is whole'),
    ],
  },
  {
    folder: 2,
    title: 'Bread log',
    edited: '8 November',
    tags: ['baking'],
    isPinned: false,
    isTrashed: false,
    blocks: [
      text(
        '72% water, 11 hours on the counter. Good crumb, crust too dark on the left side of the oven.'
      ),
    ],
  },
  {
    folder: 4,
    title: 'Names for the boat',
    edited: '2 November',
    tags: [],
    isPinned: false,
    isTrashed: true,
    blocks: [bullet('Second Wind'), bullet('Tuesday'), bullet('Petrichor')],
  },
  {
    folder: null,
    title: 'Parking code',
    edited: '28 October',
    tags: [],
    isPinned: false,
    isTrashed: true,
    blocks: [text('Level 2, blue zone. Expired.')],
  },
];
