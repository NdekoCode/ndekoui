'use client';

import { useState } from 'react';

import { useCountdown } from '@/registry/ndeko/ui/auth-card';

import { codeProblemOf } from './code-field';
import {
  FALLBACK_NAME,
  PREVIEW_CODE,
  PREVIEW_PASSWORD,
  RESEND_SECONDS,
  WORK_MS,
  FIRST_PASSKEYS,
  passkeyAt,
  type Step,
} from './data';
import { useDelay, useField, usePageFocus } from './parts';
import { emailProblemOf, passwordProblemOf, requiredProblemOf } from './rules';

const MISMATCH = 'That password does not match. Try again or reset it';

const EMAIL_STEPS: Step[] = ['sign-in', 'sign-up', 'forgot'];

const SIGN_UP_STEPS: Step[] = ['sign-up', 'verify'];

const NEW_PASSWORD_STEPS: Step[] = ['sign-up', 'new-password'];

export function useAuthSession() {
  const [step, setStep] = useState<Step>('start');
  const [hasMoved, setHasMoved] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [promptError, setPromptError] = useState<string | null>(null);
  const [passkeys, setPasskeys] = useState(FIRST_PASSKEYS);
  const [nextPasskey, setNextPasskey] = useState(4);
  const [seconds, setSeconds] = useCountdown();
  const name = useField(FALLBACK_NAME);
  const email = useField();
  const password = useField();
  const code = useField();
  const { focusProblem, focusTitle } = usePageFocus();

  function goTo(next: Step) {
    setIsWorking(false);
    setNotice(null);
    setPromptError(null);
    password.change('');
    code.change('');
    name.setError(null);
    email.setError(null);
    const wasSigningUp = SIGN_UP_STEPS.includes(step);
    const isGivingUp = wasSigningUp && next === 'start';
    if (isGivingUp) {
      name.change(FALLBACK_NAME);
    }
    if (next === 'sign-up') {
      name.change('');
    }
    setHasMoved(true);
    setStep(next);
  }

  function resend() {
    setSeconds(RESEND_SECONDS);
  }

  function openPrompt() {
    setPromptError(null);
    setIsPromptOpen(true);
  }

  function cancelPrompt() {
    setIsPromptOpen(false);
    setPromptError(
      'The device check was cancelled. Try again when you are ready.'
    );
  }

  function addPasskey() {
    setPasskeys([...passkeys, passkeyAt(nextPasskey)]);
    setNextPasskey(nextPasskey + 1);
  }

  function confirmPrompt() {
    setIsPromptOpen(false);
    const isSigningIn = step === 'start';
    const hasNoPasskey = passkeys.length === 0;
    if (isSigningIn && hasNoPasskey) {
      setPromptError('No passkey opens this account. Sign in with a password.');
      return;
    }
    if (!isSigningIn) {
      addPasskey();
    }
    goTo('home');
  }

  function removePasskey(id: number) {
    setPasskeys(passkeys.filter((passkey) => passkey.id !== id));
    focusTitle();
  }

  function findProblem() {
    const problems: (string | null)[] = [];
    if (step === 'sign-up') {
      const problem = requiredProblemOf(name.value, 'Enter your name');
      name.setError(problem);
      problems.push(problem);
    }
    if (EMAIL_STEPS.includes(step)) {
      const problem = emailProblemOf(email.value);
      email.setError(problem);
      problems.push(problem);
    }
    if (step === 'sign-in') {
      const problem = requiredProblemOf(password.value, 'Enter your password');
      password.setError(problem);
      problems.push(problem);
    }
    if (NEW_PASSWORD_STEPS.includes(step)) {
      const problem = passwordProblemOf(password.value);
      password.setError(problem);
      problems.push(problem);
    }
    return problems.some((problem) => problem !== null);
  }

  function submit() {
    if (isWorking) {
      return;
    }
    const hasProblem = findProblem();
    if (hasProblem) {
      focusProblem();
      return;
    }
    setIsWorking(true);
  }

  function checkCode() {
    const problem = codeProblemOf(code.value, PREVIEW_CODE);
    if (problem !== null) {
      code.setError(problem);
      return;
    }
    if (step === 'verify') {
      setPasskeys([]);
      goTo('add-passkey');
      return;
    }
    goTo('home');
  }

  function checkPassword() {
    if (password.value === PREVIEW_PASSWORD) {
      goTo('two-factor');
      return;
    }
    password.setError(MISMATCH);
    focusProblem();
  }

  function finish() {
    setIsWorking(false);
    if (step === 'sign-in') {
      checkPassword();
    }
    if (step === 'sign-up') {
      goTo('verify');
      resend();
    }
    if (step === 'verify' || step === 'two-factor') {
      checkCode();
    }
    if (step === 'forgot') {
      goTo('reset-sent');
      resend();
    }
    if (step === 'new-password') {
      goTo('sign-in');
      setNotice('Password changed. Sign in with the new one.');
    }
  }

  useDelay(isWorking, WORK_MS, finish);

  return {
    step,
    hasMoved,
    isWorking,
    notice,
    seconds,
    name,
    email,
    password,
    code,
    isPromptOpen,
    promptError,
    passkeys,
    goTo,
    submit,
    resend,
    openPrompt,
    cancelPrompt,
    confirmPrompt,
    removePasskey,
  };
}

export type Session = ReturnType<typeof useAuthSession>;
