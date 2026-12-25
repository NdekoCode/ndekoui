export const ORGANISATION_NAME = 'Mossbridge';

export const WORK_MS = 900;

export const PREVIEW_PASSWORD = 'Lantern2046';

export const OWNER = 'Owner';

export const ROLES = ['Admin', 'Member', 'Guest'];

const ALL_ROLE_NAMES = [OWNER, ...ROLES];

export const ALL_ROLES = 'All roles';

export const ROLE_FILTERS = [ALL_ROLES, ...ALL_ROLE_NAMES];

export const ROLE_SEGMENTS = ALL_ROLE_NAMES.map((role) => ({
  value: role,
  label: role,
}));

export const ALL_AREAS = 'All areas';

export const AREA_FILTERS = [
  ALL_AREAS,
  'Profile',
  'Security',
  'Sessions',
  'Members',
  'Roles',
  'Domains',
  'Single sign-on',
  'API keys',
  'Account',
];

export const SESSION_LENGTHS = ['One day', 'One week', 'One month'];

export const KEY_SCOPES = ['Read only', 'Read and write'];

export const VERIFY_HOST = '_mossbridge';

export type Section =
  | 'profile'
  | 'security'
  | 'sessions'
  | 'members'
  | 'roles'
  | 'domains'
  | 'single-sign-on'
  | 'keys'
  | 'audit';

type SectionText = {
  label: string;
  line: string;
};

export const SECTION_TEXTS: Record<Section, SectionText> = {
  profile: { label: 'Profile', line: 'How others see you in Mossbridge.' },
  security: { label: 'Security', line: 'How you prove it is you.' },
  sessions: {
    label: 'Sessions',
    line: 'Every device signed in to your account.',
  },
  members: {
    label: 'Members',
    line: 'Who belongs to the organisation, and what they are.',
  },
  roles: { label: 'Roles', line: 'What each role can do.' },
  domains: { label: 'Domains', line: 'Prove which web addresses are yours.' },
  'single-sign-on': {
    label: 'Single sign-on',
    line: 'Let people sign in with your own provider.',
  },
  keys: { label: 'API keys', line: 'Keys let your tools talk to Mossbridge.' },
  audit: {
    label: 'Audit log',
    line: 'Everything that changed, newest first.',
  },
};

type NavGroup = {
  label: string;
  sections: Section[];
};

export const NAV_GROUPS: NavGroup[] = [
  { label: 'Your account', sections: ['profile', 'security', 'sessions'] },
  {
    label: 'Organisation',
    sections: [
      'members',
      'roles',
      'domains',
      'single-sign-on',
      'keys',
      'audit',
    ],
  },
];

export type Profile = {
  name: string;
  email: string;
  title: string;
};

export const FIRST_PROFILE: Profile = {
  name: 'Odalys Pemberwick',
  email: 'odalys@mossbridge.example',
  title: 'Workshop lead',
};

export type Device = {
  id: number;
  name: string;
  place: string;
  seen: string;
  isPhone: boolean;
  isCurrent: boolean;
};

export const FIRST_DEVICES: Device[] = [
  {
    id: 0,
    name: 'Laptop in the office',
    place: 'Mossbridge',
    seen: 'Active now',
    isPhone: false,
    isCurrent: true,
  },
  {
    id: 1,
    name: 'Phone',
    place: 'Mossbridge',
    seen: 'Active 2 hours ago',
    isPhone: true,
    isCurrent: false,
  },
  {
    id: 2,
    name: 'Workshop computer',
    place: 'Elderquay',
    seen: 'Active 3 days ago',
    isPhone: false,
    isCurrent: false,
  },
];

export type Member = {
  id: number;
  name: string;
  email: string;
  role: string;
  isPending: boolean;
};

export const FIRST_MEMBERS: Member[] = [
  {
    id: 0,
    name: 'Odalys Pemberwick',
    email: 'odalys@mossbridge.example',
    role: OWNER,
    isPending: false,
  },
  {
    id: 1,
    name: 'Corwin Ashdale',
    email: 'corwin@mossbridge.example',
    role: 'Admin',
    isPending: false,
  },
  {
    id: 2,
    name: 'Nerys Calloway',
    email: 'nerys@mossbridge.example',
    role: 'Member',
    isPending: false,
  },
  {
    id: 3,
    name: 'Tobiah Wrenfield',
    email: 'tobiah@mossbridge.example',
    role: 'Member',
    isPending: false,
  },
  {
    id: 4,
    name: 'Ilse Varnhagen',
    email: 'ilse@elderquay.example',
    role: 'Guest',
    isPending: false,
  },
];

export function shownMembers(members: Member[], text: string, role: string) {
  const needle = text.trim().toLowerCase();
  return members.filter((member) => {
    const hasRole = role === ALL_ROLES || member.role === role;
    const inName = member.name.toLowerCase().includes(needle);
    const inEmail = member.email.toLowerCase().includes(needle);
    const hasText = inName || inEmail;
    return hasRole && hasText;
  });
}

export function inviteProblemOf(members: Member[], email: string) {
  const address = email.toLowerCase();
  const isKnown = members.some((member) => {
    const hasEmail = member.email.toLowerCase() === address;
    const hasName = member.name.toLowerCase() === address;
    return hasEmail || hasName;
  });
  if (isKnown) {
    return 'This person is already here';
  }
  return null;
}

export function peopleLineOf(count: number) {
  if (count === 0) {
    return 'Nobody has this role';
  }
  if (count === 1) {
    return '1 person has this role';
  }
  return `${count} people have this role`;
}

export type Permission = {
  id: string;
  label: string;
  line: string;
};

export const PERMISSIONS: Permission[] = [
  {
    id: 'projects',
    label: 'Edit projects',
    line: 'Create, change and archive any project.',
  },
  {
    id: 'people',
    label: 'Invite people',
    line: 'Send invitations and remove members.',
  },
  {
    id: 'exports',
    label: 'Export data',
    line: 'Download projects and their history.',
  },
  {
    id: 'keys',
    label: 'Manage API keys',
    line: 'Create and revoke keys for the organisation.',
  },
  {
    id: 'billing',
    label: 'See billing',
    line: 'Read invoices and change the plan.',
  },
];

export type Grants = Record<string, string[]>;

export const FIRST_GRANTS: Grants = {
  Admin: ['projects', 'people', 'exports', 'keys'],
  Member: ['projects', 'exports'],
  Guest: [],
};

export function isGranted(grants: Grants, role: string, permission: string) {
  if (role === OWNER) {
    return true;
  }
  return grants[role].includes(permission);
}

export type Domain = {
  id: number;
  name: string;
  checks: number;
  isVerified: boolean;
};

export const FIRST_DOMAINS: Domain[] = [
  { id: 0, name: 'mossbridge.example', checks: 1, isVerified: true },
  { id: 1, name: 'mossbridge-lab.example', checks: 1, isVerified: false },
];

export function hasVerified(domains: Domain[]) {
  return domains.some((domain) => domain.isVerified);
}

export function recordOf(id: number) {
  const number = 5200 + id * 37;
  return `mossbridge-check-${number}`;
}

export function cleanDomain(text: string) {
  return text.trim().toLowerCase();
}

function isDomainShaped(name: string) {
  const hasDot = name.includes('.');
  const hasBadEdge = name.startsWith('.') || name.endsWith('.');
  const hasBadLetter = /[@/ :]/.test(name);
  const isClean = !hasBadEdge && !hasBadLetter;
  return hasDot && isClean;
}

export function domainProblemOf(domains: Domain[], text: string) {
  const name = cleanDomain(text);
  if (name === '') {
    return 'Enter a domain';
  }
  if (!isDomainShaped(name)) {
    return 'Write it like company.example';
  }
  const isKnown = domains.some((domain) => domain.name === name);
  if (isKnown) {
    return 'This domain is already in the list';
  }
  return null;
}

const SECURE_START = 'https://';

export function addressProblemOf(text: string) {
  const address = text.trim();
  if (address === '') {
    return 'Enter the sign-in address';
  }
  const isSecure = address.startsWith(SECURE_START);
  const hasHost = address.length > SECURE_START.length;
  if (isSecure && hasHost) {
    return null;
  }
  return 'The address starts with https://';
}

export type ApiKey = {
  id: number;
  name: string;
  scope: string;
  created: string;
};

export const FIRST_KEYS: ApiKey[] = [
  {
    id: 0,
    name: 'Stock counter',
    scope: 'Read only',
    created: 'Created on 3 February',
  },
  {
    id: 1,
    name: 'Nightly backup',
    scope: 'Read and write',
    created: 'Created on 19 April',
  },
];

function keyNumberOf(id: number) {
  return 7100 + id * 53;
}

export function secretOf(id: number) {
  return `preview-key-not-real-${keyNumberOf(id)}`;
}

export function tailOf(id: number) {
  return `ends in ${keyNumberOf(id)}`;
}

export type LogLine = {
  id: number;
  area: string;
  who: string;
  text: string;
  when: string;
};

export const FIRST_LOG: LogLine[] = [
  {
    id: 3,
    area: 'Members',
    who: 'Corwin Ashdale',
    text: 'Changed the role of Ilse Varnhagen to Guest',
    when: 'Yesterday',
  },
  {
    id: 2,
    area: 'Domains',
    who: 'Odalys Pemberwick',
    text: 'Verified mossbridge.example',
    when: '2 May',
  },
  {
    id: 1,
    area: 'API keys',
    who: 'Corwin Ashdale',
    text: 'Created the key Nightly backup',
    when: '19 April',
  },
  {
    id: 0,
    area: 'Security',
    who: 'Odalys Pemberwick',
    text: 'Changed the password',
    when: '4 March',
  },
];

export function shownLog(log: LogLine[], text: string, area: string) {
  const needle = text.trim().toLowerCase();
  return log.filter((line) => {
    const hasArea = area === ALL_AREAS || line.area === area;
    const inText = line.text.toLowerCase().includes(needle);
    const inWho = line.who.toLowerCase().includes(needle);
    const hasText = inText || inWho;
    return hasArea && hasText;
  });
}

export type Ask =
  | { kind: 'two-step-off' }
  | { kind: 'sign-out-others' }
  | { kind: 'remove-member'; id: number }
  | { kind: 'remove-domain'; id: number }
  | { kind: 'revoke-key'; id: number }
  | { kind: 'single-sign-on-off' };

type AskText = {
  title: string;
  line: string;
  action: string;
};

export const ASK_TEXTS: Record<Ask['kind'], AskText> = {
  'two-step-off': {
    title: 'Turn off two-step sign-in?',
    line: 'Your password alone will open this account.',
    action: 'Turn off',
  },
  'sign-out-others': {
    title: 'Sign out everywhere else?',
    line: 'This device stays signed in. The others ask for your password.',
    action: 'Sign out the others',
  },
  'remove-member': {
    title: 'Remove this person?',
    line: 'They lose access at once. What they made stays in the organisation.',
    action: 'Remove the person',
  },
  'remove-domain': {
    title: 'Remove this domain?',
    line: 'Single sign-on turns off if no verified domain is left.',
    action: 'Remove the domain',
  },
  'revoke-key': {
    title: 'Revoke this key?',
    line: 'Anything that uses it stops working at once.',
    action: 'Revoke the key',
  },
  'single-sign-on-off': {
    title: 'Turn off single sign-on?',
    line: 'People sign in with their own password again.',
    action: 'Turn off',
  },
};
