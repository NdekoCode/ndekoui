import type { Message, Presence } from './model';

export type Person = {
  name: string;
  role: string;
  presence: Presence;
};

type FirstRoom = {
  id: number;
  name: string;
  topic: string;
  person: number | null;
  unread: number;
};

export const ME = 0;

export const PEOPLE: readonly Person[] = [
  { name: 'Noor Haddad', role: 'You', presence: 'active' },
  { name: 'Elio Marchetti', role: 'Set design', presence: 'active' },
  { name: 'Saoirse Quinn', role: 'Lighting', presence: 'away' },
  { name: 'Bram de Wit', role: 'Workshop', presence: 'active' },
  { name: 'Aiko Tanabe', role: 'Stage manager', presence: 'busy' },
  { name: 'Femi Adeyemi', role: 'Tickets', presence: 'offline' },
];

export const FIRST_ROOMS: readonly FirstRoom[] = [
  {
    id: 1,
    name: 'stage-build',
    topic: 'Everything that gets a screw or a coat of paint',
    person: null,
    unread: 0,
  },
  {
    id: 2,
    name: 'opening-night',
    topic: 'Friday the 14th, doors at half past seven',
    person: null,
    unread: 2,
  },
  {
    id: 3,
    name: 'lighting',
    topic: 'Cues, lamps and the haze machine',
    person: null,
    unread: 0,
  },
  {
    id: 4,
    name: 'canteen',
    topic: 'Lunch and other emergencies',
    person: null,
    unread: 0,
  },
  { id: 5, name: PEOPLE[4].name, topic: '', person: 4, unread: 1 },
  { id: 6, name: PEOPLE[3].name, topic: '', person: 3, unread: 0 },
  { id: 7, name: PEOPLE[5].name, topic: '', person: 5, unread: 0 },
];

function said(
  id: number,
  room: number,
  author: number,
  time: string,
  text: string
): Message {
  return {
    id,
    room,
    parent: null,
    author,
    time,
    body: { kind: 'text', text },
    reactions: [],
  };
}

export const FIRST_MESSAGES: readonly Message[] = [
  said(
    1,
    1,
    3,
    '09:04',
    'The staircase is glued and clamped. Nobody touches it until two.'
  ),
  {
    id: 2,
    room: 1,
    parent: null,
    author: 1,
    time: '09:11',
    body: {
      kind: 'text',
      text: 'Lovely. I moved the window flat 30 cm to the left so the door can open all the way.',
    },
    reactions: [
      { kind: 'like', people: [3, 4] },
      { kind: 'done', people: [0] },
    ],
  },
  said(
    3,
    1,
    1,
    '09:12',
    '@Saoirse that means your second lamp needs a longer arm.'
  ),
  {
    id: 4,
    room: 1,
    parent: null,
    author: 2,
    time: '09:26',
    body: { kind: 'voice', seconds: 23 },
    reactions: [{ kind: 'smile', people: [1] }],
  },
  said(5, 1, 0, '09:31', 'Got it. Can the arm go up before the paint dries?'),
  said(6, 1, 3, '09:33', 'Give me until four and it is yours.'),
  {
    id: 7,
    room: 1,
    parent: 2,
    author: 4,
    time: '09:14',
    body: {
      kind: 'text',
      text: 'Does the actor still reach the handle from the sofa?',
    },
    reactions: [],
  },
  {
    id: 8,
    room: 1,
    parent: 2,
    author: 1,
    time: '09:16',
    body: {
      kind: 'text',
      text: 'With one step more. I taped the spot so we can try it after lunch.',
    },
    reactions: [{ kind: 'like', people: [4] }],
  },
  said(
    9,
    2,
    5,
    'Yesterday',
    '212 seats sold, 38 left. The balcony went first this time.'
  ),
  said(
    10,
    2,
    4,
    '08:40',
    'Full run on Thursday at 18:00. Costumes on, phones off.'
  ),
  said(
    11,
    2,
    1,
    '08:52',
    'The printer promised the programmes for Wednesday noon.'
  ),
  said(
    12,
    3,
    2,
    'Monday',
    'Cue 14 is slower now. It reads as dusk and no longer as a power cut.'
  ),
  said(13, 3, 0, 'Monday', 'Much better. Keep it.'),
  said(
    14,
    4,
    3,
    'Yesterday',
    'There is soup. There is also a queue for the soup.'
  ),
  said(
    15,
    5,
    4,
    '08:15',
    'Could you stand in for the prompt desk tomorrow morning? One hour, I promise.'
  ),
  said(16, 6, 3, 'Yesterday', 'Your ladder is back in the paint store.'),
  said(17, 6, 0, 'Yesterday', 'Thank you. I will stop hiding it.'),
  said(18, 7, 5, 'Friday', 'Two wheelchair places were added in row C.'),
];

export const REPLIES = [
  'On it, give me ten minutes.',
  'That works for me.',
  'Let me check with the workshop and come back to you.',
  'Good call. I will add it to the list for tomorrow.',
  'Yes, and I will bring the long ladder.',
] as const;
