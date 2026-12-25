export const PRODUCT_NAME = 'Thistledown';

export const PREVIEW_PASSWORD = 'Orchard2046';

export const PREVIEW_CODE = '306184';

export const WORK_MS = 900;

export const RESEND_SECONDS = 30;

export const FALLBACK_NAME = 'Ines Hallorand';

export type Step =
  | 'sign-in'
  | 'sign-up'
  | 'verify'
  | 'two-factor'
  | 'forgot'
  | 'reset-sent'
  | 'new-password'
  | 'home';

type SceneRow = {
  label: string;
  state: string;
};

export type Scene = {
  key: string;
  title: string;
  line: string;
  cardTitle: string;
  rows: SceneRow[];
};

const TODAY: Scene = {
  key: 'today',
  title: 'The whole house on one list',
  line: 'Shopping, repairs and whose turn it is, shared with the people you live with.',
  cardTitle: 'Today at Quarry Lane',
  rows: [
    { label: 'Water the tomatoes', state: 'Tomas' },
    { label: 'Call about the boiler', state: 'You' },
    { label: 'Oats, soap, lemons', state: 'Adaeze' },
  ],
};

const START: Scene = {
  key: 'start',
  title: 'Set up in one evening',
  line: 'Name the house, invite the others, and the first list writes itself.',
  cardTitle: 'Your first evening',
  rows: [
    { label: 'Create your account', state: 'Now' },
    { label: 'Confirm your email', state: 'Next' },
    { label: 'Invite the house', state: 'Later' },
  ],
};

const CHECKS: Scene = {
  key: 'checks',
  title: 'Only the people you picked',
  line: 'A code each time someone new signs in keeps the house list in the house.',
  cardTitle: 'Signed in this week',
  rows: [
    { label: 'Kitchen tablet', state: 'Monday' },
    { label: 'Phone of Tomas', state: 'Tuesday' },
    { label: 'This device', state: 'Asking now' },
  ],
};

const RECOVERY: Scene = {
  key: 'recovery',
  title: 'Nothing is lost',
  line: 'Your lists stay as they are while you choose a new password.',
  cardTitle: 'Kept safe for you',
  rows: [
    { label: 'Lists', state: '4 open' },
    { label: 'House members', state: '3 people' },
    { label: 'Shared calendar', state: 'Up to date' },
  ],
};

export const SCENES: Record<Step, Scene> = {
  'sign-in': TODAY,
  'sign-up': START,
  verify: CHECKS,
  'two-factor': CHECKS,
  forgot: RECOVERY,
  'reset-sent': RECOVERY,
  'new-password': RECOVERY,
  home: TODAY,
};

export type Chore = {
  id: number;
  label: string;
  owner: string;
  isDone: boolean;
};

export const CHORES: Chore[] = [
  { id: 0, label: 'Call about the boiler', owner: 'You', isDone: false },
  {
    id: 1,
    label: 'Water the tomatoes',
    owner: 'Tomas Wrenbury',
    isDone: false,
  },
  {
    id: 2,
    label: 'Buy oats, soap and lemons',
    owner: 'Adaeze Fennimore',
    isDone: false,
  },
  { id: 3, label: 'Return the ladder', owner: 'Piet Lomanck', isDone: false },
];
