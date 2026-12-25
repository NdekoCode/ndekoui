export const PRODUCT_NAME = 'Larkfield';

export const PERSON = 'Ines Hallorand';

export const LINK_PAGE = 'larkfield.example/tv';

export const CODE_SECONDS = 90;

export const APPROVE_MS = 900;

const CODES = ['FERN-2741', 'MOSS-6308', 'REED-9152', 'DUNE-4076'];

export const FILMS = [
  {
    name: 'The Long Orchard',
    color: 'color-mix(in oklab, var(--series-1) 82%, black)',
  },
  {
    name: 'Salt Road',
    color: 'color-mix(in oklab, var(--series-2) 82%, black)',
  },
  {
    name: 'Night Ferry',
    color: 'color-mix(in oklab, var(--series-3) 82%, black)',
  },
  {
    name: 'A Field Guide',
    color: 'color-mix(in oklab, var(--series-4) 82%, black)',
  },
];

export type Answer = 'waiting' | 'denied' | 'signed-in';

export type Screen = Answer | 'expired';

export function screenOf(answer: Answer, seconds: number): Screen {
  const isWaiting = answer === 'waiting';
  if (isWaiting && seconds === 0) {
    return 'expired';
  }
  return answer;
}

export function codeAt(turn: number) {
  return CODES[turn % CODES.length];
}

function cleanedCode(text: string) {
  const kept = text.replace(/[^a-z0-9]/gi, '');
  return kept.toUpperCase();
}

export function codeProblemOf(typed: string, turn: number, screen: Screen) {
  const cleaned = cleanedCode(typed);
  if (cleaned === '') {
    return 'Enter the code from your television';
  }
  const isCurrent = cleaned === cleanedCode(codeAt(turn));
  const isLive = screen === 'waiting';
  if (isCurrent && isLive) {
    return null;
  }
  const isOld = CODES.some((code) => cleanedCode(code) === cleaned);
  if (isOld) {
    return 'That code has expired. Use the one on screen now';
  }
  return 'No television shows this code. Check the letters';
}
