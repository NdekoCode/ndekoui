'use client';

import { useState } from 'react';

import { CHECK_MS, PREVIEW_PASSWORD } from './data';
import { useDelay, useField, usePageFocus } from './parts';
import { emailProblemOf, requiredProblemOf } from './rules';

const MISMATCH = 'That password does not match. Try again or reset it';

export type Step = 'form' | 'reset-sent' | 'signed-in';

export type Provider = 'Google' | 'GitHub';

export function useAuthSession() {
  const [step, setStep] = useState<Step>('form');
  const [hasMoved, setHasMoved] = useState(false);
  const [isRemembered, setIsRemembered] = useState(true);
  const [provider, setProvider] = useState<Provider | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const email = useField();
  const password = useField();
  const { focusProblem } = usePageFocus();

  function goTo(next: Step) {
    setStep(next);
    setHasMoved(true);
  }

  function submit() {
    if (isChecking) {
      return;
    }
    const emailProblem = emailProblemOf(email.value);
    const passwordProblem = requiredProblemOf(
      password.value,
      'Enter your password'
    );
    email.setError(emailProblem);
    password.setError(passwordProblem);
    if (emailProblem || passwordProblem) {
      focusProblem();
      return;
    }
    setIsChecking(true);
  }

  function openProvider(name: Provider) {
    setProvider(name);
    setIsChecking(true);
  }

  function sendReset() {
    const problem = emailProblemOf(email.value);
    email.setError(problem);
    if (problem) {
      focusProblem();
      return;
    }
    goTo('reset-sent');
  }

  function signOut() {
    password.change('');
    setProvider(null);
    goTo('form');
  }

  function finish() {
    setIsChecking(false);
    const isRight = password.value === PREVIEW_PASSWORD;
    if (provider || isRight) {
      goTo('signed-in');
      return;
    }
    password.setError(MISMATCH);
    focusProblem();
  }

  useDelay(isChecking, CHECK_MS, finish);

  return {
    step,
    hasMoved,
    email,
    password,
    isRemembered,
    setIsRemembered,
    provider,
    isChecking,
    goTo,
    submit,
    openProvider,
    sendReset,
    signOut,
  };
}

export type Session = ReturnType<typeof useAuthSession>;
