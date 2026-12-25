export const PRODUCT_NAME = 'Drizzlewick';

export const WORK_MS = 1000;

export const RESEND_SECONDS = 20;

export type Stage = 'forgot' | 'sent' | 'choose' | 'done';

export const JOURNEY: { stage: Stage; label: string }[] = [
  { stage: 'forgot', label: 'Ask for a link' },
  { stage: 'sent', label: 'Open the email' },
  { stage: 'choose', label: 'Choose a password' },
  { stage: 'done', label: 'All set' },
];

export const OLD_MAILS = [
  {
    sender: 'Maren Tolliver',
    subject: 'Rain radar for the weekend',
    time: '08:40',
  },
  {
    sender: 'Allotment Office',
    subject: 'Your plot is renewed',
    time: 'Yesterday',
  },
  {
    sender: 'Bram Okeley',
    subject: 'Photos from the walk',
    time: 'Monday',
  },
];

export function sentLineOf(sentCount: number) {
  if (sentCount > 1) {
    return 'We sent a new link. Only the newest one works.';
  }
  return 'The link works once and lasts 30 minutes.';
}
