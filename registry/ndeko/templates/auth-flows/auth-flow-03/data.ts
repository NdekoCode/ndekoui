export const PRODUCT_NAME = 'Ashgrove';

export const ADDRESS_HOST = 'ashgrove.example';

export const INVITE_CODE = 'ASH-4417';

export const CHECK_MS = 900;

export const TASK_MS = 750;

export const SIZES = ['Just me', '2 to 10', '11 to 50', 'Over 50'];

export const ROLES = ['Admin', 'Member', 'Guest'];

const DEFAULT_ROLE = 'Member';

export const INVITE_LIMIT = 6;

export type Step =
  | 'choice'
  | 'details'
  | 'invite'
  | 'plan'
  | 'code'
  | 'organisation'
  | 'preparing'
  | 'done';

export type Way = 'create' | 'join';

export const STAGES: Record<Way, string[]> = {
  create: ['Create or join', 'Organisation', 'People', 'Plan', 'Workspace'],
  join: ['Create or join', 'Invitation', 'Organisation', 'Workspace'],
};

export function stageIndexOf(step: Step, way: Way) {
  const count = STAGES[way].length;
  const indexes: Record<Step, number> = {
    choice: 0,
    details: 1,
    code: 1,
    invite: 2,
    organisation: 2,
    plan: 3,
    preparing: count - 1,
    done: count,
  };
  return indexes[step];
}

export type Invite = {
  id: number;
  email: string;
  role: string;
  error: string | null;
};

export function blankInvite(id: number): Invite {
  return { id, email: '', role: DEFAULT_ROLE, error: null };
}

export const FIRST_INVITES = [blankInvite(0), blankInvite(1)];

export function filledCountOf(invites: Invite[]) {
  return invites.filter((invite) => invite.email.trim() !== '').length;
}

export function invitesLabelOf(count: number) {
  if (count === 0) {
    return 'Continue without inviting';
  }
  if (count === 1) {
    return 'Invite 1 person';
  }
  return `Invite ${count} people`;
}

export type Plan = {
  id: string;
  name: string;
  line: string;
  monthly: number;
  yearly: number;
  features: string[];
};

const SEED: Plan = {
  id: 'seed',
  name: 'Seed',
  line: 'For trying things out together.',
  monthly: 0,
  yearly: 0,
  features: ['Three projects', 'Thirty days of history', 'Email help'],
};

const GROVE: Plan = {
  id: 'grove',
  name: 'Grove',
  line: 'For a team that works here every day.',
  monthly: 12,
  yearly: 10,
  features: [
    'Projects without a limit',
    'Full history',
    'Roles and single sign-on',
  ],
};

export const PLANS = [SEED, GROVE];

export const DEFAULT_PLAN = GROVE.id;

export function planOf(id: string) {
  return PLANS.find((plan) => plan.id === id) ?? SEED;
}

export function priceOf(plan: Plan, isYearly: boolean) {
  if (isYearly) {
    return plan.yearly;
  }
  return plan.monthly;
}

export function billLineOf(plan: Plan, isYearly: boolean, people: number) {
  const price = priceOf(plan, isYearly);
  if (price === 0) {
    return 'Nothing to pay';
  }
  const month = price * people;
  if (isYearly) {
    const year = month * 12;
    return `$${year} a year for ${people}`;
  }
  return `$${month} a month for ${people}`;
}

export const ORGANISATION = {
  name: 'Tidewater Studio',
  line: 'Boat interiors, eleven people',
  invitedBy: 'Maren Tolliver',
  members: ['Maren Tolliver', 'Bram Okeley', 'Ines Hallorand', 'Piet Lomanck'],
};

export const TASKS: Record<Way, string[]> = {
  create: [
    'Reserve your address',
    'Send the invitations',
    'Set up roles',
    'Open the first project',
  ],
  join: [
    'Accept the invitation',
    'Load the projects you can see',
    'Tell the team you are here',
  ],
};
