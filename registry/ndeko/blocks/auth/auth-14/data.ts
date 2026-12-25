export const PRODUCT_NAME = 'Cinderwell';

export const PERSON = 'Oriane Veldt';

export const PERSON_EMAIL = 'oriane@cinderwell.example';

export const SETUP_KEY = 'KR4T 5FEN 27QX MLOW';

export const SETUP_LINK =
  'otpauth://totp/Cinderwell:oriane?secret=KR4T5FEN27QXMLOW&issuer=Cinderwell';

export const PREVIEW_CODE = '482913';

export const CHECK_MS = 900;

export const SHEET_NAME = 'cinderwell-recovery-codes.txt';

export const RECOVERY_CODES = [
  'fern-4821',
  'moss-7730',
  'clay-1956',
  'reed-6042',
  'oak-3318',
  'dune-9075',
  'pine-2264',
  'loam-5409',
];

export type Stage = 'scan' | 'codes';

export const STAGE_TEXTS: Record<Stage, { title: string; line: string }> = {
  scan: {
    title: 'Connect an authenticator app',
    line: 'Scan the square with the app, then type the six digits it shows.',
  },
  codes: {
    title: 'Keep these recovery codes',
    line: 'Each one signs you in once if you lose your phone.',
  },
};
