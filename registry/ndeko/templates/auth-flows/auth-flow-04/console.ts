'use client';

import { useState } from 'react';

import {
  FIRST_DEVICES,
  FIRST_DOMAINS,
  FIRST_GRANTS,
  FIRST_KEYS,
  FIRST_LOG,
  FIRST_MEMBERS,
  FIRST_PROFILE,
  OWNER,
  SESSION_LENGTHS,
  cleanDomain,
  hasVerified,
  isGranted,
  type Ask,
  type Permission,
  type Profile,
  type Section,
} from './data';
import { usePageFocus } from './parts';

const FIRST_RECORDS = {
  nextId: 10,
  profile: FIRST_PROFILE,
  isTwoStep: true,
  hasAlerts: true,
  sessionLength: SESSION_LENGTHS[1],
  devices: FIRST_DEVICES,
  members: FIRST_MEMBERS,
  grants: FIRST_GRANTS,
  domains: FIRST_DOMAINS,
  ssoAddress: '',
  ssoTested: '',
  isSsoOn: false,
  keys: FIRST_KEYS,
  log: FIRST_LOG,
};

type Records = typeof FIRST_RECORDS;

function stateWordOf(isOn: boolean) {
  if (isOn) {
    return 'Turned on';
  }
  return 'Turned off';
}

function logged(records: Records, area: string, text: string): Records {
  const line = {
    id: records.nextId,
    area,
    who: records.profile.name,
    text,
    when: 'Just now',
  };
  return {
    ...records,
    nextId: records.nextId + 1,
    log: [line, ...records.log],
  };
}

function withProfile(records: Records, profile: Profile): Records {
  const members = records.members.map((member) => {
    if (member.role !== OWNER) {
      return member;
    }
    return { ...member, name: profile.name, email: profile.email };
  });
  const next = { ...records, members, profile };
  return logged(next, 'Profile', 'Updated the profile');
}

function withTwoStep(records: Records, isOn: boolean): Records {
  const next = { ...records, isTwoStep: isOn };
  const word = stateWordOf(isOn);
  return logged(next, 'Security', `${word} two-step sign-in`);
}

function withAlerts(records: Records, isOn: boolean): Records {
  const next = { ...records, hasAlerts: isOn };
  const word = stateWordOf(isOn);
  return logged(next, 'Security', `${word} sign-in emails`);
}

function withSessionLength(records: Records, sessionLength: string): Records {
  const next = { ...records, sessionLength };
  const text = `Set the time before signing in again to ${sessionLength}`;
  return logged(next, 'Security', text);
}

function withoutDevice(records: Records, id: number, name: string): Records {
  const devices = records.devices.filter((device) => device.id !== id);
  return logged({ ...records, devices }, 'Sessions', `Signed out ${name}`);
}

function withoutOtherDevices(records: Records): Records {
  const devices = records.devices.filter((device) => device.isCurrent);
  const next = { ...records, devices };
  return logged(next, 'Sessions', 'Signed out every other device');
}

function withInvitation(records: Records, email: string, role: string) {
  const member = {
    id: records.nextId,
    name: email,
    email: 'Invitation sent',
    role,
    isPending: true,
  };
  const next = {
    ...records,
    nextId: records.nextId + 1,
    members: [...records.members, member],
  };
  return logged(next, 'Members', `Invited ${email} as ${role}`);
}

function withRole(records: Records, id: number, role: string): Records {
  const found = records.members.find((member) => member.id === id);
  if (!found || found.role === role) {
    return records;
  }
  const members = records.members.map((member) => {
    if (member.id !== id) {
      return member;
    }
    return { ...member, role };
  });
  const text = `Changed the role of ${found.name} to ${role}`;
  return logged({ ...records, members }, 'Members', text);
}

function withoutMember(records: Records, id: number): Records {
  const found = records.members.find((member) => member.id === id);
  if (!found) {
    return records;
  }
  const members = records.members.filter((member) => member.id !== id);
  return logged({ ...records, members }, 'Members', `Removed ${found.name}`);
}

function toggledIds(ids: string[], id: string) {
  if (ids.includes(id)) {
    return ids.filter((candidate) => candidate !== id);
  }
  return [...ids, id];
}

function withToggledGrant(
  records: Records,
  role: string,
  permission: Permission
): Records {
  const held = toggledIds(records.grants[role], permission.id);
  const grants = { ...records.grants, [role]: held };
  const word = stateWordOf(isGranted(grants, role, permission.id));
  const text = `${word} ${permission.label} for ${role}`;
  return logged({ ...records, grants }, 'Roles', text);
}

function withDomain(records: Records, text: string): Records {
  const name = cleanDomain(text);
  const domain = { id: records.nextId, name, checks: 0, isVerified: false };
  const next = {
    ...records,
    nextId: records.nextId + 1,
    domains: [...records.domains, domain],
  };
  return logged(next, 'Domains', `Added ${name}`);
}

function withCheckedDomain(records: Records, id: number): Records {
  const found = records.domains.find((domain) => domain.id === id);
  if (!found) {
    return records;
  }
  const isVerified = found.checks > 0;
  const checked = { ...found, checks: found.checks + 1, isVerified };
  const domains = records.domains.map((domain) => {
    if (domain.id !== id) {
      return domain;
    }
    return checked;
  });
  const next = { ...records, domains };
  if (!isVerified) {
    return next;
  }
  return logged(next, 'Domains', `Verified ${found.name}`);
}

function withSso(records: Records, isOn: boolean): Records {
  const next = { ...records, isSsoOn: isOn };
  const word = stateWordOf(isOn);
  return logged(next, 'Single sign-on', `${word} single sign-on`);
}

function withoutDomain(records: Records, id: number): Records {
  const found = records.domains.find((domain) => domain.id === id);
  if (!found) {
    return records;
  }
  const domains = records.domains.filter((domain) => domain.id !== id);
  const next = logged(
    { ...records, domains },
    'Domains',
    `Removed ${found.name}`
  );
  const losesSso = next.isSsoOn && !hasVerified(domains);
  if (losesSso) {
    return withSso(next, false);
  }
  return next;
}

function withSsoTest(records: Records): Records {
  const next = { ...records, ssoTested: records.ssoAddress };
  return logged(next, 'Single sign-on', 'Tested the connection');
}

function withKey(records: Records, name: string, scope: string): Records {
  const key = { id: records.nextId, name, scope, created: 'Created just now' };
  const next = {
    ...records,
    nextId: records.nextId + 1,
    keys: [...records.keys, key],
  };
  return logged(next, 'API keys', `Created the key ${name}`);
}

function withoutKey(records: Records, id: number): Records {
  const found = records.keys.find((key) => key.id === id);
  if (!found) {
    return records;
  }
  const keys = records.keys.filter((key) => key.id !== id);
  const text = `Revoked the key ${found.name}`;
  return logged({ ...records, keys }, 'API keys', text);
}

function confirmed(records: Records, ask: Ask): Records {
  switch (ask.kind) {
    case 'two-step-off':
      return withTwoStep(records, false);
    case 'sign-out-others':
      return withoutOtherDevices(records);
    case 'remove-member':
      return withoutMember(records, ask.id);
    case 'remove-domain':
      return withoutDomain(records, ask.id);
    case 'revoke-key':
      return withoutKey(records, ask.id);
    case 'single-sign-on-off':
      return withSso(records, false);
  }
}

const SWITCH_ASKS: Ask['kind'][] = ['two-step-off', 'single-sign-on-off'];

export function useConsole() {
  const [records, setRecords] = useState(FIRST_RECORDS);
  const [isSignedIn, setIsSignedIn] = useState(true);
  const [section, setSection] = useState<Section>('profile');
  const [hasMoved, setHasMoved] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [ask, setAsk] = useState<Ask>({ kind: 'two-step-off' });
  const [isAsking, setIsAsking] = useState(false);
  const { focusTitle } = usePageFocus();

  function goTo(next: Section) {
    setIsMenuOpen(false);
    setHasMoved(true);
    setSection(next);
  }

  function signOut() {
    setIsMenuOpen(false);
    setRecords((current) => logged(current, 'Account', 'Signed out'));
    setIsSignedIn(false);
    focusTitle();
  }

  function signIn() {
    setRecords((current) => logged(current, 'Account', 'Signed in'));
    setHasMoved(true);
    setIsSignedIn(true);
  }

  function askAbout(next: Ask) {
    setAsk(next);
    setIsAsking(true);
  }

  function confirm() {
    setIsAsking(false);
    setRecords((current) => confirmed(current, ask));
    const keepsItsControl = SWITCH_ASKS.includes(ask.kind);
    if (!keepsItsControl) {
      focusTitle();
    }
  }

  function signOutDevice(id: number, name: string) {
    setRecords((current) => withoutDevice(current, id, name));
    focusTitle();
  }

  function createKey(name: string, scope: string) {
    setRecords((current) => withKey(current, name, scope));
    return records.nextId;
  }

  return {
    ...records,
    isSignedIn,
    section,
    hasMoved,
    isMenuOpen,
    setIsMenuOpen,
    ask,
    isAsking,
    setIsAsking,
    goTo,
    signOut,
    signIn,
    askAbout,
    confirm,
    signOutDevice,
    createKey,
    saveProfile: (profile: Profile) =>
      setRecords((current) => withProfile(current, profile)),
    changePassword: () =>
      setRecords((current) =>
        logged(current, 'Security', 'Changed the password')
      ),
    setTwoStep: (isOn: boolean) =>
      setRecords((current) => withTwoStep(current, isOn)),
    setAlerts: (isOn: boolean) =>
      setRecords((current) => withAlerts(current, isOn)),
    setSessionLength: (length: string) =>
      setRecords((current) => withSessionLength(current, length)),
    invite: (email: string, role: string) =>
      setRecords((current) => withInvitation(current, email, role)),
    changeRole: (id: number, role: string) =>
      setRecords((current) => withRole(current, id, role)),
    toggleGrant: (role: string, permission: Permission) =>
      setRecords((current) => withToggledGrant(current, role, permission)),
    addDomain: (text: string) =>
      setRecords((current) => withDomain(current, text)),
    checkDomain: (id: number) =>
      setRecords((current) => withCheckedDomain(current, id)),
    setSso: (isOn: boolean) => setRecords((current) => withSso(current, isOn)),
    setSsoAddress: (ssoAddress: string) =>
      setRecords((current) => ({ ...current, ssoAddress })),
    finishSsoTest: () => setRecords((current) => withSsoTest(current)),
  };
}

export type Console = ReturnType<typeof useConsole>;
