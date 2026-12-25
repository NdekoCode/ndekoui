import type { Lesson, Note, Question } from './model';

function questionOf(
  text: string,
  choices: readonly string[],
  right: number,
  why: string
): Question {
  return { text, choices, right, why };
}

export const LESSONS: readonly Lesson[] = [
  {
    title: 'Finding the grain',
    about:
      'Paper bends more easily one way. Fold along it and the page lies flat.',
    scene: 'fold',
    duration: 48_000,
    lines: [
      'Hold the sheet by two edges',
      'Bend it one way, then the other',
      'The soft bend follows the grain',
      'Mark it with a small pencil line',
    ],
    questions: [
      questionOf(
        'Which bend follows the grain?',
        ['The stiff one', 'The soft one', 'Both the same'],
        1,
        'Fibres lie along the soft bend, so they resist less.'
      ),
      questionOf(
        'Where should the spine run?',
        ['Along the grain', 'Across the grain', 'It does not matter'],
        0,
        'Pages turn softly when the spine runs with the fibres.'
      ),
    ],
  },
  {
    title: 'Folding a section',
    about: '4 sheets folded together make a section of 16 pages.',
    scene: 'fold',
    duration: 56_000,
    lines: [
      'Line up the 4 sheets',
      'Bring the right edge to the left',
      'Hold the corner before you press',
      'Run the bone folder down the crease',
    ],
    questions: [
      questionOf(
        'How many pages do 4 folded sheets give?',
        ['8 pages', '12 pages', '16 pages'],
        2,
        'Each folded sheet has 2 leaves, and a leaf has 2 sides.'
      ),
      questionOf(
        'What do you hold before pressing?',
        ['The corner', 'The crease', 'The spine'],
        0,
        'The corner sets the angle. The crease follows from it.'
      ),
    ],
  },
  {
    title: 'Piercing the spine',
    about: 'Three holes in the fold, made from the inside out.',
    scene: 'pierce',
    duration: 44_000,
    lines: [
      'Open the section in the middle',
      'Lay the guide in the fold',
      'Pierce the centre first',
      'Then one hole on each side',
    ],
    questions: [
      questionOf(
        'From which side do you pierce?',
        ['From the inside', 'From the outside', 'From the top edge'],
        0,
        'From the inside you see the fold, so the hole lands on it.'
      ),
      questionOf(
        'Which hole comes first?',
        ['The top one', 'The centre one', 'The bottom one'],
        1,
        'The centre hole pins the sheets while you make the others.'
      ),
    ],
  },
  {
    title: 'Three hole stitch',
    about: 'One thread, one knot, and a booklet that opens flat.',
    scene: 'stitch',
    duration: 72_000,
    lines: [
      'Go in through the centre hole',
      'Come out at the top',
      'Pass the centre and go in at the bottom',
      'Tie the knot over the long stitch',
    ],
    questions: [
      questionOf(
        'Where does the needle start?',
        ['Top hole', 'Centre hole', 'Bottom hole'],
        1,
        'Starting in the centre puts the knot there too.'
      ),
      questionOf(
        'What goes under the knot?',
        ['The long stitch', 'The cover', 'Nothing'],
        0,
        'Trapping the long stitch keeps the thread tight.'
      ),
    ],
  },
  {
    title: 'A cover from card',
    about: 'Cut it 3 millimetres larger than the pages, then score the spine.',
    scene: 'fold',
    duration: 52_000,
    lines: [
      'Measure the sewn pages',
      'Add 3 millimetres on 3 sides',
      'Score the card, do not cut it',
      'Fold away from the scored line',
    ],
    questions: [
      questionOf(
        'How much larger is the cover?',
        ['1 millimetre', '3 millimetres', '10 millimetres'],
        1,
        '3 millimetres protect the pages without catching.'
      ),
      questionOf(
        'What does scoring do?',
        ['Cuts the card', 'Prepares the fold', 'Marks the title'],
        1,
        'A score crushes the card in a line, so it folds cleanly.'
      ),
    ],
  },
  {
    title: 'Pressing the book',
    about: 'Weight and one night of patience do the rest.',
    scene: 'press',
    duration: 40_000,
    lines: [
      'Put the book between 2 boards',
      'Slip in a sheet of clean paper',
      'Add weight in the middle',
      'Leave it until the morning',
    ],
    questions: [
      questionOf(
        'Where does the weight go?',
        ['On the spine', 'In the middle', 'On a corner'],
        1,
        'In the middle it spreads evenly through the board.'
      ),
      questionOf(
        'How long does it stay?',
        ['1 minute', '1 hour', 'One night'],
        2,
        'Paper needs hours to settle into its new shape.'
      ),
    ],
  },
];

export const FIRST_NOTES: readonly Note[] = [
  { id: 1, lesson: 2, at: 12_000, text: 'Use the old phone book as a base' },
  {
    id: 2,
    lesson: 2,
    at: 27_000,
    text: 'Centre first, it stops the sheets sliding',
  },
  { id: 3, lesson: 1, at: 31_000, text: 'Corner, hold, then press' },
];
