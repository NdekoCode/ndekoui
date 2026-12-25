export const PRODUCT_NAME = 'Pebblewick';

export const PREVIEW_PASSWORD = 'Lantern2046';

export const PREVIEW_CODE = '751902';

export const WORK_MS = 900;

export const PROMPT_MS = 1100;

export const RESEND_SECONDS = 30;

export const FALLBACK_NAME = 'Adaeze Fennimore';

export type Step =
  | 'start'
  | 'sign-in'
  | 'sign-up'
  | 'verify'
  | 'two-factor'
  | 'forgot'
  | 'reset-sent'
  | 'new-password'
  | 'add-passkey'
  | 'home';

export const FOOTERS: Record<Step, string> = {
  start: 'A passkey never leaves your device',
  'sign-in': 'Your password is only checked, never shown',
  'sign-up': 'You can delete the account at any time',
  verify: 'Codes change every 30 seconds',
  'two-factor': 'Codes change every 30 seconds',
  forgot: 'The link works once',
  'reset-sent': 'The link works once',
  'new-password': 'Other devices are signed out',
  'add-passkey': 'You can add more later',
  home: 'Signed in on this device',
};

export type Passkey = {
  id: number;
  device: string;
  added: string;
};

const DEVICE_NAMES = [
  'This laptop',
  'Kitchen tablet',
  'Spare phone',
  'Security key',
];

export const FIRST_PASSKEYS: Passkey[] = [
  { id: 0, device: 'Phone of Adaeze', added: 'Added on 12 May' },
];

export function passkeyAt(id: number): Passkey {
  const index = id % DEVICE_NAMES.length;
  return { id, device: DEVICE_NAMES[index], added: 'Added just now' };
}

export function passkeyLineOf(count: number) {
  if (count === 0) {
    return 'No passkeys. Your password is the only way in.';
  }
  if (count === 1) {
    return '1 passkey opens this account.';
  }
  return `${count} passkeys open this account.`;
}
