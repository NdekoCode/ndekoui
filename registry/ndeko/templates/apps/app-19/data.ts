import { runOf, type Plan, type Run, type Step } from './model';

function stepOf(
  title: string,
  lines: readonly string[],
  extras: Pick<Step, 'approval' | 'output'> = {}
): Step {
  return { title, lines, ...extras };
}

const VENUES: Plan = {
  steps: [
    stepOf('Read the brief', [
      '40 people, one day in April',
      'Step free access, daylight, own food',
    ]),
    stepOf('Look for venues', [
      '18 places within 30 minutes of the station',
      'Kept 3 with step free access',
    ]),
    stepOf(
      'Compare them',
      ['Put price, size and daylight side by side', 'Checked the April dates'],
      {
        output: {
          name: 'venues.csv',
          lines: [
            'name, seats, day rate',
            'The Boat Shed, 48, 620',
            'Mill Room, 60, 780',
            'Garden Hall, 42, 540',
          ],
        },
      }
    ),
    stepOf(
      'Write to the venues',
      ['Wrote a message for each venue', 'Sent and saved in your outbox'],
      {
        approval: {
          title: 'Send 3 emails in your name',
          details: [
            'bookings@boatshed.example',
            'hello@millroom.example',
            'office@gardenhall.example',
          ],
          yes: 'Send the emails',
          refused:
            'Garden Hall fits best: 42 seats, daylight on two sides and the lowest day rate. No email was sent, so the dates are still to confirm.',
        },
      }
    ),
    stepOf(
      'Write the recommendation',
      ['Ranked them on the brief', 'Kept it to one page'],
      {
        output: {
          name: 'recommendation.md',
          lines: [
            'First choice: Garden Hall',
            'Daylight on two sides and the lowest rate.',
            'Second choice: The Boat Shed',
            'Closer to the station, darker in the morning.',
          ],
        },
      }
    ),
  ],
  result:
    'Garden Hall fits best: 42 seats, daylight on two sides and the lowest day rate. The Boat Shed is a good second choice.',
};

const RECEIPTS: Plan = {
  steps: [
    stepOf('Open the folder', [
      '214 files in Shared, Receipts',
      '14 of them have no date in the name',
    ]),
    stepOf(
      'Read the 14 receipts',
      ['Found the date and shop on each one', '2 look like copies'],
      {
        output: {
          name: 'renames.txt',
          lines: [
            'scan01.pdf becomes 2 March, Paper Lane.pdf',
            'scan02.pdf becomes 4 March, Taxi.pdf',
            'scan03.pdf becomes 4 March, Lunch.pdf',
            '11 more lines',
          ],
        },
      }
    ),
    stepOf(
      'Rename and move',
      ['Renamed 14 files', 'Moved the 2 copies to Archive'],
      {
        approval: {
          title: 'Rename 14 files and move 2 to Archive',
          details: ['Shared, Receipts, March', 'Nothing is deleted'],
          yes: 'Rename the files',
          refused:
            'The receipts folder is as you left it. The new names are ready in renames.txt if you change your mind.',
        },
      }
    ),
    stepOf('Check the folder', [
      'Opened every file once',
      'Totals did not change',
    ]),
  ],
  result:
    'The receipts folder is sorted by date and shop. The 2 copies are in Archive in case you need them.',
};

const INTERVIEWS: Plan = {
  steps: [
    stepOf('Read 6 interviews', ['52 pages in total', 'Marked 38 quotes']),
    stepOf('Group what people said', [
      'Finding a file takes too long',
      'Sharing with guests is unclear',
    ]),
    stepOf(
      'Write the summary',
      ['One page, 3 themes', 'Every claim points to a quote'],
      {
        output: {
          name: 'interviews.md',
          lines: [
            '1. Search is the first complaint, 5 of 6 people',
            '2. Guests do not know what they can open',
            '3. People like the weekly email',
          ],
        },
      }
    ),
  ],
  result:
    '5 of 6 people lose time looking for files. Guests do not know what they can open. The weekly email is the part people like.',
};

const LINKS: Plan = {
  steps: [
    stepOf('Collect the links', [
      '96 links on 31 pages',
      'Skipped 4 private pages',
    ]),
    stepOf('Open each link', ['91 work', '5 lead nowhere'], {
      output: {
        name: 'broken-links.csv',
        lines: [
          'page, link',
          'Holidays, old calendar',
          'Travel, rail discount',
          '3 more lines',
        ],
      },
    }),
    stepOf('Look for replacements', [
      'Found a new address for 4',
      '1 page is gone',
    ]),
  ],
  result:
    '5 of 96 links are broken. 4 have a new address, ready to paste. The rail discount page no longer exists.',
};

export const ANYTHING: Plan = {
  steps: [
    stepOf('Read the request', [
      'Looked for names, dates and limits',
      'Nothing is missing',
    ]),
    stepOf('Look through your files', ['Opened 12 files', '3 are useful here']),
    stepOf(
      'Write an answer',
      ['Kept it short', 'Added where each fact comes from'],
      {
        output: {
          name: 'answer.md',
          lines: ['A first answer, with 3 sources', 'Edit it as you like'],
        },
      }
    ),
  ],
  result:
    'A first answer is ready in answer.md, with the 3 files it comes from.',
};

export const FIRST_RUNS: readonly Run[] = [
  {
    ...runOf(1, 'Compare venues for the spring workshop', VENUES),
    step: 2,
    state: 'running',
  },
  {
    ...runOf(2, 'Tidy the shared receipts folder', RECEIPTS),
    step: 2,
    state: 'waiting',
  },
  runOf(3, 'Check the links in the handbook', LINKS),
  {
    ...runOf(4, 'Summarise the March interviews', INTERVIEWS),
    step: 3,
    state: 'done',
  },
];
