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
  type Step,
} from './data';
import { useDelay, useField, usePageFocus } from './parts';
import { emailProblemOf, passwordProblemOf, requiredProblemOf } from './rules';

const MISMATCH = 'That password does not match. Try again or reset it';

const EMAIL_STEPS: Step[] = ['sign-in', 'sign-up', 'forgot'];

const NEW_PASSWORD_STEPS: Step[] = ['sign-up', 'new-password'];

export function useAuthSession() {
  const [step, setStep] = useState<Step>('sign-in');
  const [hasMoved, setHasMoved] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [seconds, setSeconds] = useCountdown();
  const name = useField(FALLBACK_NAME);
  const email = useField();
  const password = useField();
  const code = useField();
  const { focusProblem } = usePageFocus();

  function goTo(next: Step) {
    setIsWorking(false);
    setNotice(null);
    password.change('');
    code.change('');
    name.setError(null);
    email.setError(null);
    if (next === 'sign-in') {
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
    if (problem === null) {
      goTo('home');
      return;
    }
    code.setError(problem);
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
    goTo,
    submit,
    resend,
  };
}

export type Session = ReturnType<typeof useAuthSession>;
