import type { BlockManifest } from '@/registry/ndeko/blocks/types';

export const manifest: BlockManifest = [
  {
    name: 'auth-01',
    title: 'Sign in with a one-time code',
    description:
      'An email, then a six-digit code, then signed in: the card resizes between steps, the button turns into its working state and a wrong code says what to do next.',
    files: ['index.tsx', 'auth-kit.tsx', 'data.ts'],
    previewHeight: 640,
  },
  {
    name: 'auth-02',
    title: 'Sign up with live password rules',
    description:
      'Name, email and password with rules that tick as they are met, a reveal button that swaps its eye, and errors that fold away once you type again.',
    files: ['index.tsx', 'password-parts.tsx', 'auth-kit.tsx', 'data.ts'],
    previewHeight: 720,
  },
  {
    name: 'auth-03',
    title: 'Reset password',
    description:
      'Ask for a link, check your email with a resend countdown, choose a new password typed twice, then a confirmation, all in one card that resizes to each step.',
    files: ['index.tsx', 'password-parts.tsx', 'auth-kit.tsx', 'data.ts'],
    previewHeight: 680,
  },
  {
    name: 'auth-04',
    title: 'Sign in and pick a workspace',
    description:
      'Google or GitHub in one press, or an email and a six-digit code, then the workspaces with their members and a dashed row that creates one; the card resizes from step to step, and the mark of the workspace picked travels to the middle as it turns into Opening Brightmoor, then lands on a check.',
    files: [
      'index.tsx',
      'steps.tsx',
      'auth-frame.tsx',
      'session.ts',
      'data.ts',
    ],
    previewHeight: 720,
  },
  {
    name: 'auth-05',
    title: 'Sign in beside a preview',
    description:
      'A sign in form on one side and a tilted board from the product on the other, drawn in code.',
    files: [
      'index.tsx',
      'data.ts',
      'parts.tsx',
      'password-field.tsx',
      'preview.tsx',
      'rules.ts',
      'session.ts',
    ],
    previewHeight: 820,
  },
  {
    name: 'auth-06',
    title: 'Sign up with live workspace',
    description:
      'A sign up form whose side panel draws the workspace as its name, team and colour are typed.',
    files: [
      'index.tsx',
      'choices.tsx',
      'data.ts',
      'parts.tsx',
      'rules.ts',
      'workspace-view.tsx',
    ],
    previewHeight: 860,
  },
  {
    name: 'auth-07',
    title: 'Email first card',
    description:
      'A centred card that asks for the email, then shows the right next step, with a footer that changes with it.',
    files: [
      'index.tsx',
      'data.ts',
      'parts.tsx',
      'password-field.tsx',
      'rules.ts',
    ],
    previewHeight: 760,
  },
  {
    name: 'auth-08',
    title: 'Role choice sign up',
    description:
      'Three role cards lead to a form made for the role that was picked.',
    files: ['index.tsx', 'choices.tsx', 'data.ts', 'parts.tsx', 'rules.ts'],
    previewHeight: 820,
  },
  {
    name: 'auth-09',
    title: 'Four-step sign up',
    description:
      'Account, profile, topics and a review, with progress and a profile card that fills in along the way.',
    files: [
      'index.tsx',
      'data.ts',
      'parts.tsx',
      'password-field.tsx',
      'profile-card.tsx',
      'rules.ts',
    ],
    previewHeight: 880,
  },
  {
    name: 'auth-10',
    title: 'Password reset journey',
    description:
      'Ask for a link, open the drawn email, choose a new password and finish, with every step marked.',
    files: [
      'index.tsx',
      'data.ts',
      'inbox.tsx',
      'parts.tsx',
      'password-field.tsx',
      'rules.ts',
    ],
    previewHeight: 860,
  },
  {
    name: 'auth-11',
    title: 'Organisation details',
    description:
      'Logo, name, web address, size and colour, with a check that says if the address is free.',
    files: [
      'index.tsx',
      'choice-select.tsx',
      'choices.tsx',
      'data.ts',
      'logo-field.tsx',
      'parts.tsx',
      'rules.ts',
    ],
    previewHeight: 940,
  },
  {
    name: 'auth-12',
    title: 'Waitlist page',
    description:
      'Join a waitlist, see your place in the line and invite friends to move up.',
    files: ['index.tsx', 'data.ts', 'parts.tsx', 'place-card.tsx', 'rules.ts'],
    previewHeight: 800,
  },
  {
    name: 'auth-13',
    title: 'Single sign-on by domain',
    description:
      'A work email finds the company sign in page, or explains why it cannot.',
    files: ['index.tsx', 'data.ts', 'parts.tsx', 'rules.ts'],
    previewHeight: 760,
  },
  {
    name: 'auth-14',
    title: 'Two-step sign-in setup',
    description:
      'A security page with a dialog that shows a QR code, checks a code and hands over recovery codes.',
    files: [
      'index.tsx',
      'code-field.tsx',
      'code-sheet.ts',
      'data.ts',
      'parts.tsx',
      'setup-dialog.tsx',
    ],
    previewHeight: 860,
  },
  {
    name: 'auth-15',
    title: 'Sign in on three phones',
    description:
      'Welcome, account and code screens on three phones, which become one phone on a small screen.',
    files: [
      'index.tsx',
      'data.ts',
      'keypad.tsx',
      'parts.tsx',
      'phone.tsx',
      'rules.ts',
    ],
    previewHeight: 900,
  },
  {
    name: 'auth-16',
    title: 'Television sign in',
    description:
      'A television shows a code and a phone page approves it, with expiry and refusal.',
    files: ['index.tsx', 'data.ts', 'parts.tsx', 'television.tsx'],
    previewHeight: 860,
  },
];
