export const PRODUCT_NAME = 'Harrowgate';

export const CREATE_MS = 1200;

const HEADLINE_LIMIT = 60;

export const STEPS = [
  {
    key: 'account',
    name: 'Account',
    title: 'Start with an account',
    line: 'You sign in with these later.',
  },
  {
    key: 'profile',
    name: 'Profile',
    title: 'How should we introduce you?',
    line: 'Members see this on everything you share.',
  },
  {
    key: 'topics',
    name: 'Topics',
    title: 'What do you like to make?',
    line: 'Pick up to three. They shape your first feed.',
  },
  {
    key: 'review',
    name: 'Review',
    title: 'Does this look right?',
    line: 'Nothing is public until you create the account.',
  },
];

export const STEP_COUNT = STEPS.length;

export const LAST_STEP = STEP_COUNT - 1;

export const DONE = STEP_COUNT;

export const TOPIC_LIMIT = 3;

export const TOPICS = [
  'Pottery',
  'Bookbinding',
  'Weaving',
  'Woodwork',
  'Letterpress',
  'Dyeing',
  'Basketry',
  'Glass',
  'Paper',
];

export function handleOf(name: string) {
  const lowered = name.toLowerCase();
  return lowered.replace(/[^a-z0-9]/g, '');
}

export function headlineProblemOf(headline: string) {
  const characters = Array.from(headline);
  if (characters.length <= HEADLINE_LIMIT) {
    return null;
  }
  return `Keep it under ${HEADLINE_LIMIT} characters`;
}
