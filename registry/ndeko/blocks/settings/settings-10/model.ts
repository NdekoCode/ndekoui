import type { Dispatch, SetStateAction } from 'react';

import type { Choice } from './choice-menu';

export type Role = 'owner' | 'admin' | 'editor' | 'viewer';

export type RoleFilter = Role | 'everyone';

const SEATS = 10;

const EMAIL = /^[^\s@]+@\S*\.\S*$/;

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'Owner',
  admin: 'Admin',
  editor: 'Editor',
  viewer: 'Viewer',
};

export const ROLE_HINTS: Record<Role, string> = {
  owner: 'Everything, billing included',
  admin: 'People and settings',
  editor: 'Creates and changes work',
  viewer: 'Reads and comments',
};

export const INVITE_CHOICES: readonly Choice<Role>[] = [
  { id: 'admin', label: ROLE_LABELS.admin },
  { id: 'editor', label: ROLE_LABELS.editor },
  { id: 'viewer', label: ROLE_LABELS.viewer },
];

export const ROLE_CHOICES: readonly Choice<Role>[] = [
  { id: 'owner', label: ROLE_LABELS.owner },
  ...INVITE_CHOICES,
];

export const FILTER_CHOICES: readonly Choice<RoleFilter>[] = [
  { id: 'everyone', label: 'Everyone' },
  ...ROLE_CHOICES,
];

export type Member = {
  id: number;
  name: string;
  email: string;
  role: Role;
  seen: string;
  isYou?: boolean;
};

export type Invitation = {
  email: string;
  role: Role;
  sent: string;
  isExpired: boolean;
};

export type Team = {
  members: readonly Member[];
  invitations: readonly Invitation[];
  query: string;
  filter: RoleFilter;
  email: string;
  role: Role;
  emailError: string | null;
  leaving: number | null;
  leavingName: string;
  spoken: string;
};

export type TeamProps = {
  team: Team;
  setTeam: Dispatch<SetStateAction<Team>>;
};

export const FIRST_TEAM: Team = {
  members: [
    {
      id: 1,
      name: 'Sana Whitlock',
      email: 'sana@loom.example',
      role: 'owner',
      seen: 'Now',
      isYou: true,
    },
    {
      id: 2,
      name: 'Priya Lindholm',
      email: 'priya@loom.example',
      role: 'admin',
      seen: '12 min ago',
    },
    {
      id: 3,
      name: 'Tomas Achebe',
      email: 'tomas@loom.example',
      role: 'editor',
      seen: 'Yesterday',
    },
    {
      id: 4,
      name: 'Wren Castile',
      email: 'wren@loom.example',
      role: 'editor',
      seen: 'Monday',
    },
    {
      id: 5,
      name: 'Oskar Bellamy',
      email: 'oskar@loom.example',
      role: 'viewer',
      seen: 'In November',
    },
  ],
  invitations: [
    {
      email: 'lena@loom.example',
      role: 'editor',
      sent: 'Sent yesterday',
      isExpired: false,
    },
    {
      email: 'noor@fieldnote.example',
      role: 'viewer',
      sent: 'Sent 3 weeks ago',
      isExpired: true,
    },
  ],
  query: '',
  filter: 'everyone',
  email: '',
  role: 'editor',
  emailError: null,
  leaving: null,
  leavingName: '',
  spoken: '',
};

function hasRole(member: Member, filter: RoleFilter) {
  if (filter === 'everyone') {
    return true;
  }
  return member.role === filter;
}

function says(member: Member, wanted: string) {
  const isInName = member.name.toLowerCase().includes(wanted);
  const isInEmail = member.email.includes(wanted);
  return isInName || isInEmail;
}

export function shownMembersOf(team: Team) {
  const wanted = team.query.trim().toLowerCase();
  return team.members.filter((member) => {
    const isWantedRole = hasRole(member, team.filter);
    return isWantedRole && says(member, wanted);
  });
}

export function clearFilters(team: Team): Team {
  return { ...team, query: '', filter: 'everyone' };
}

function usedSeatsOf(team: Team) {
  return team.members.length + team.invitations.length;
}

export function seatsTextOf(team: Team) {
  return `${usedSeatsOf(team)} of ${SEATS} seats used`;
}

export function isLastOwner(team: Team, member: Member) {
  const owners = team.members.filter(({ role }) => role === 'owner');
  const isOwner = member.role === 'owner';
  return isOwner && owners.length === 1;
}

export function changeRole(team: Team, member: Member, role: Role): Team {
  const members = team.members.map((candidate) => {
    if (candidate.id !== member.id) {
      return candidate;
    }
    return { ...candidate, role };
  });
  const roleName = ROLE_LABELS[role].toLowerCase();
  return { ...team, members, spoken: `${member.name} is now ${roleName}` };
}

export function changeEmail(team: Team, email: string): Team {
  return { ...team, email, emailError: null };
}

function emailProblemOf(team: Team, email: string) {
  const isMember = team.members.some((member) => member.email === email);
  const isInvited = team.invitations.some(
    (invitation) => invitation.email === email
  );
  if (!EMAIL.test(email)) {
    return 'Write an email such as ana@studio.example';
  }
  if (isMember) {
    return 'This person is already a member';
  }
  if (isInvited) {
    return 'This person already has an invitation';
  }
  if (usedSeatsOf(team) >= SEATS) {
    return 'Every seat is used, remove one first';
  }
  return null;
}

export function invite(team: Team): Team {
  const email = team.email.trim().toLowerCase();
  const emailError = emailProblemOf(team, email);
  if (emailError) {
    return { ...team, emailError };
  }
  const invitation: Invitation = {
    email,
    role: team.role,
    sent: 'Sent just now',
    isExpired: false,
  };
  return {
    ...team,
    invitations: [invitation, ...team.invitations],
    email: '',
    spoken: `Invitation sent to ${email}`,
  };
}

export function resend(team: Team, email: string): Team {
  const invitations = team.invitations.map((invitation) => {
    if (invitation.email !== email) {
      return invitation;
    }
    return { ...invitation, sent: 'Sent just now', isExpired: false };
  });
  return {
    ...team,
    invitations,
    spoken: `Invitation sent again to ${email}`,
  };
}

export function revoke(team: Team, email: string): Team {
  const invitations = team.invitations.filter(
    (invitation) => invitation.email !== email
  );
  return { ...team, invitations, spoken: `Invitation of ${email} withdrawn` };
}

export function askToRemove(team: Team, member: Member): Team {
  return { ...team, leaving: member.id, leavingName: member.name };
}

export function keepMember(team: Team): Team {
  return { ...team, leaving: null };
}

export function removeMember(team: Team): Team {
  if (team.leaving === null) {
    return team;
  }
  const members = team.members.filter((member) => member.id !== team.leaving);
  return {
    ...team,
    members,
    leaving: null,
    spoken: `${team.leavingName} removed`,
  };
}
