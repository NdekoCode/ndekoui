import type { ComponentManifest } from '@/registry/ndeko/components/types';

export const manifest: ComponentManifest = [
  {
    name: 'auth-kit-01',
    source: 'ndeko',
    title: 'Sign in',
    description:
      'Google, GitHub, an email or a passkey, with the way used last time marked.',
  },
  {
    name: 'auth-kit-02',
    source: 'ndeko',
    title: 'Password for a known email',
    description:
      'The account is recognized, so only the password is left, with a way to another email and a sign in link after a wrong try.',
  },
  {
    name: 'auth-kit-03',
    source: 'ndeko',
    title: 'Sign up with password rules',
    description:
      'A strength meter and a checklist that answer while the password is typed.',
  },
  {
    name: 'auth-kit-04',
    source: 'ndeko',
    title: 'Email code',
    description:
      'Six digits by email, with a countdown before the next one and a way to correct the address.',
  },
  {
    name: 'auth-kit-05',
    source: 'ndeko',
    title: 'Magic link',
    description:
      'The page waits for the emailed link, notices when it opens and says when it has expired.',
  },
  {
    name: 'auth-kit-06',
    source: 'ndeko',
    title: 'Passkey creation',
    description:
      'Explains a passkey, waits for the device, then shows the created key or what stopped it.',
  },
  {
    name: 'auth-kit-07',
    source: 'ndeko',
    title: 'One tap prompt',
    description:
      'A saved account offered in the corner of the page, without leaving it.',
  },
  {
    name: 'auth-kit-08',
    source: 'ndeko',
    title: 'Account chooser',
    description:
      'The accounts used on this device with their sessions, plus adding and removing one.',
  },
  {
    name: 'auth-kit-09',
    source: 'ndeko',
    title: 'Single sign-on by domain',
    description:
      'The work email finds the organization, and the button takes its name.',
  },
  {
    name: 'auth-kit-10',
    source: 'ndeko',
    title: 'Single sign-on required',
    description:
      'Says who turned the other ways off, opens the one that is left and lets people ask for an exception.',
  },
  {
    name: 'auth-kit-11',
    source: 'ndeko',
    title: 'Forgot password',
    description:
      'Sends a reset link and gives the same answer for every address.',
  },
  {
    name: 'auth-kit-12',
    source: 'ndeko',
    title: 'New password',
    description:
      'Rules, a second entry that is compared while typing, and the choice to sign out other devices.',
  },
  {
    name: 'auth-kit-13',
    source: 'ndeko',
    title: 'Two-factor set-up',
    description:
      'A real QR code, the same key to type by hand, and a code to prove it works.',
  },
  {
    name: 'auth-kit-14',
    source: 'ndeko',
    title: 'Backup codes',
    description:
      'Ten codes to copy, download or print, kept behind a confirmation that they are saved.',
  },
  {
    name: 'auth-kit-15',
    source: 'ndeko',
    title: 'Two-factor challenge',
    description:
      'A code from the app first, then a text, a security key or a backup code.',
  },
  {
    name: 'auth-kit-16',
    source: 'ndeko',
    title: 'Phone sign in',
    description:
      'A searchable country list, a number checked for its country, and a code by text.',
  },
  {
    name: 'auth-kit-17',
    source: 'ndeko',
    title: 'Connect a device',
    description:
      'Type the code shown on a TV, check which device it is, then allow or refuse it.',
  },
  {
    name: 'auth-kit-18',
    source: 'ndeko',
    title: 'App permissions',
    description:
      'What an app may read or post, with the optional parts switched one by one.',
  },
  {
    name: 'auth-kit-19',
    source: 'ndeko',
    title: 'Waitlist',
    description: 'A place in line that moves up with every colleague invited.',
  },
  {
    name: 'auth-kit-20',
    source: 'ndeko',
    title: 'Session expired',
    description:
      'Signing back in happens over the page, and the unfinished draft stays underneath.',
  },
  {
    name: 'auth-kit-21',
    source: 'ndeko',
    title: 'Account locked',
    description:
      'A countdown to the next try, with three ways to get in sooner.',
  },
  {
    name: 'auth-kit-22',
    source: 'ndeko',
    title: 'Confirm it is you',
    description:
      'A password or a passkey before a secret is shown, trusted for two minutes.',
  },
  {
    name: 'auth-kit-23',
    source: 'ndeko',
    title: 'Wallet sign in',
    description:
      'Pick a wallet, scan its code, then read and sign a plain message.',
  },
  {
    name: 'auth-kit-24',
    source: 'ndeko',
    title: 'Hold to verify',
    description:
      'Press and hold to pass the check, with a question for people who cannot hold a button.',
  },
  {
    name: 'auth-kit-25',
    source: 'ndeko',
    title: 'Create an organisation',
    description:
      'A form with a logo, a name and an address checked as you type, beside a preview of the workspace.',
  },
  {
    name: 'auth-kit-26',
    source: 'ndeko',
    title: 'Choose an organisation',
    description:
      'The organisations you belong to, with pending invitations to join or decline above them.',
  },
  {
    name: 'auth-kit-27',
    source: 'ndeko',
    title: 'Accept an invitation',
    description:
      'An invitation that notices the wrong account, then lets you join or decline.',
  },
  {
    name: 'auth-kit-28',
    source: 'ndeko',
    title: 'Invite by email list',
    description:
      'Paste a list of emails, fix the ones that cannot be sent and give each person a role.',
  },
  {
    name: 'auth-kit-29',
    source: 'ndeko',
    title: 'Members table',
    description:
      'Search and filter members, change a role, resend an invitation or remove someone.',
  },
  {
    name: 'auth-kit-30',
    source: 'ndeko',
    title: 'Roles and permissions',
    description:
      'A matrix of permissions by role where a permission brings the ones it needs, saved in one go.',
  },
  {
    name: 'auth-kit-31',
    source: 'ndeko',
    title: 'User profile panel',
    description:
      'Profile, email addresses and connected accounts of a person in three tabs.',
  },
  {
    name: 'auth-kit-32',
    source: 'ndeko',
    title: 'Passkeys manager',
    description:
      'Add a passkey, rename it in place, see when it was last used and remove it.',
  },
  {
    name: 'auth-kit-33',
    source: 'ndeko',
    title: 'Active devices',
    description:
      'Every device signed in to the account, to sign out one by one or all at once.',
  },
  {
    name: 'auth-kit-34',
    source: 'ndeko',
    title: 'Change password',
    description:
      'The current password, a new one checked against live rules and the choice to sign out other devices.',
  },
  {
    name: 'auth-kit-35',
    source: 'ndeko',
    title: 'Delete account',
    description:
      'What is lost, a hand over of ownership, a typed confirmation and a delay to change your mind.',
  },
  {
    name: 'auth-kit-36',
    source: 'ndeko',
    title: 'Connected accounts',
    description:
      'Connect and disconnect sign in accounts, with the last way in protected.',
  },
  {
    name: 'auth-kit-37',
    source: 'ndeko',
    title: 'Domain verification',
    description:
      'A DNS record to copy, a check that can come back empty and a verified domain.',
  },
  {
    name: 'auth-kit-38',
    source: 'ndeko',
    title: 'Single sign-on set-up',
    description:
      'Four steps to connect a SAML or OpenID Connect provider, test it and turn it on.',
  },
  {
    name: 'auth-kit-39',
    source: 'ndeko',
    title: 'Directory sync',
    description:
      'The state of the last sync, groups mapped to roles and the people who were skipped.',
  },
  {
    name: 'auth-kit-40',
    source: 'ndeko',
    title: 'API keys',
    description:
      'Create a key, copy it the only time it is shown and revoke the ones you no longer use.',
  },
  {
    name: 'auth-kit-41',
    source: 'ndeko',
    title: 'Audit log',
    description:
      'Events grouped by day with a search, two filters and the detail of what changed.',
  },
  {
    name: 'auth-kit-42',
    source: 'ndeko',
    title: 'Impersonation banner',
    description:
      'A banner over the account of someone else with the time left, more time and a stop button.',
  },
  {
    name: 'auth-kit-43',
    source: 'ndeko',
    title: 'Two-factor policy',
    description:
      'Require two-factor sign in for an organisation and remind the members who do not have it.',
  },
  {
    name: 'auth-kit-44',
    source: 'ndeko',
    title: 'Verify email banner',
    description:
      'A banner that sends the link again after a countdown or lets you correct the address.',
  },
  {
    name: 'auth-kit-45',
    source: 'ndeko',
    title: 'Complete your profile',
    description:
      'A picture, a display name and a username checked as you type.',
  },
  {
    name: 'auth-kit-46',
    source: 'ndeko',
    title: 'Request workspace access',
    description:
      'Ask an owner to let you in, follow the request and see it approved or declined.',
  },
  {
    name: 'auth-kit-47',
    source: 'ndeko',
    title: 'Security overview',
    description:
      'The protections to turn on, the most useful first, and the ones already on.',
  },
  {
    name: 'auth-kit-48',
    source: 'ndeko',
    title: 'New sign in notice',
    description:
      'A sign in from a new device to recognise, or to refuse and secure the account.',
  },
];
