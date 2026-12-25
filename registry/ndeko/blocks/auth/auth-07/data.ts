export const PRODUCT_NAME = 'Quillmoor';

export const KNOWN_EMAIL = 'ines@quillmoor.example';

export const PREVIEW_PASSWORD = 'Harbour2046';

export const CHECK_MS = 900;

export const MISMATCH = 'That password does not match this account';

export type Stage = 'email' | 'known' | 'new' | 'signed-in' | 'created';

type StageText = {
  title: string;
  line: string;
  footer: string;
};

export const STAGE_TEXTS: Record<Stage, StageText> = {
  email: {
    title: 'Sign in or sign up',
    line: 'Start with your email. We work out the rest.',
    footer: 'One form for new and returning people',
  },
  known: {
    title: 'Welcome back',
    line: 'We know this address. Enter its password.',
    footer: 'Not your account? Change the email above',
  },
  new: {
    title: 'Create your account',
    line: 'This address is new here. Two more things and you are in.',
    footer: 'Already have an account? Change the email above',
  },
  'signed-in': {
    title: 'You are signed in',
    line: 'Your notebooks are where you left them.',
    footer: 'Signed in on this device only',
  },
  created: {
    title: 'Your account is ready',
    line: 'Your first notebook is waiting for you.',
    footer: 'A welcome email is on its way',
  },
};

export function isSettled(stage: Stage) {
  return stage === 'signed-in' || stage === 'created';
}

export function stageFor(email: string): Stage {
  const address = email.trim().toLowerCase();
  if (address === KNOWN_EMAIL) {
    return 'known';
  }
  return 'new';
}
