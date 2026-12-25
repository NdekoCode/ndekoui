'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { DEFAULT_COLOR } from './choices';
import {
  CHECK_MS,
  DEFAULT_PLAN,
  FIRST_INVITES,
  INVITE_CODE,
  INVITE_LIMIT,
  ORGANISATION,
  SIZES,
  TASK_MS,
  TASKS,
  blankInvite,
  type Invite,
  type Step,
  type Way,
} from './data';
import { useDelay, useField, usePageFocus } from './parts';
import { emailProblemOf, requiredProblemOf } from './rules';

function codeProblemOf(code: string) {
  const cleaned = code.trim();
  if (cleaned === '') {
    return 'Enter the code from your invitation';
  }
  if (cleaned.toUpperCase() !== INVITE_CODE) {
    return 'This code does not open any organisation';
  }
  return null;
}

function inviteProblemOf(address: string, seen: Set<string>) {
  if (address === '') {
    return null;
  }
  if (seen.has(address)) {
    return 'This person is already in the list';
  }
  return emailProblemOf(address);
}

function checkedInvites(invites: Invite[]) {
  const seen = new Set<string>();
  const checked: Invite[] = [];
  for (const invite of invites) {
    const address = invite.email.trim().toLowerCase();
    const error = inviteProblemOf(address, seen);
    seen.add(address);
    checked.push({ ...invite, error });
  }
  return checked;
}

function organisationNameOf(way: Way, name: string) {
  if (way === 'join') {
    return ORGANISATION.name;
  }
  return name.trim();
}

function useTicks(isRunning: boolean, tickMs: number, onTick: () => void) {
  const tick = useEffectEvent(onTick);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => tick(), tickMs);
    return () => clearInterval(timer);
  }, [isRunning, tickMs]);
}

export function useOnboarding() {
  const [step, setStep] = useState<Step>('choice');
  const [way, setWay] = useState<Way>('create');
  const [hasMoved, setHasMoved] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [size, setSize] = useState(SIZES[1]);
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [invites, setInvites] = useState(FIRST_INVITES);
  const [nextInvite, setNextInvite] = useState(FIRST_INVITES.length);
  const [plan, setPlan] = useState(DEFAULT_PLAN);
  const [isYearly, setIsYearly] = useState(true);
  const [doneTasks, setDoneTasks] = useState(0);
  const name = useField();
  const code = useField();
  const { focusProblem, focusTitle } = usePageFocus();

  function goTo(next: Step) {
    setIsChecking(false);
    setHasMoved(true);
    setStep(next);
  }

  function start(next: Way) {
    setWay(next);
    if (next === 'create') {
      goTo('details');
      return;
    }
    goTo('code');
  }

  function saveDetails() {
    const problem = requiredProblemOf(name.value, 'Name your organisation');
    name.setError(problem);
    if (problem !== null) {
      focusProblem();
      return;
    }
    goTo('invite');
  }

  function addInvite() {
    if (invites.length === INVITE_LIMIT) {
      return;
    }
    setInvites([...invites, blankInvite(nextInvite)]);
    setNextInvite(nextInvite + 1);
  }

  function removeInvite(id: number) {
    setInvites(invites.filter((invite) => invite.id !== id));
    focusTitle();
  }

  function changeInvite(id: number, change: Partial<Invite>) {
    const next = invites.map((invite) => {
      if (invite.id !== id) {
        return invite;
      }
      return { ...invite, ...change };
    });
    setInvites(next);
  }

  function saveInvites() {
    const checked = checkedInvites(invites);
    const hasProblem = checked.some((invite) => invite.error !== null);
    setInvites(checked);
    if (hasProblem) {
      focusProblem();
      return;
    }
    goTo('plan');
  }

  function checkInvitation() {
    setIsChecking(true);
  }

  function prepare() {
    setDoneTasks(0);
    goTo('preparing');
  }

  function restart() {
    name.change('');
    code.change('');
    setInvites(FIRST_INVITES);
    goTo('choice');
  }

  useDelay(isChecking, CHECK_MS, () => {
    setIsChecking(false);
    const problem = codeProblemOf(code.value);
    code.setError(problem);
    if (problem !== null) {
      focusProblem();
      return;
    }
    goTo('organisation');
  });

  useTicks(step === 'preparing', TASK_MS, () => {
    if (doneTasks === TASKS[way].length) {
      goTo('done');
      return;
    }
    setDoneTasks(doneTasks + 1);
  });

  return {
    step,
    way,
    hasMoved,
    isChecking,
    name,
    code,
    size,
    setSize,
    color,
    setColor,
    invites,
    plan,
    setPlan,
    isYearly,
    setIsYearly,
    doneTasks,
    organisationName: organisationNameOf(way, name.value),
    goTo,
    start,
    saveDetails,
    addInvite,
    removeInvite,
    changeInvite,
    saveInvites,
    checkInvitation,
    prepare,
    restart,
  };
}

export type Session = ReturnType<typeof useOnboarding>;
