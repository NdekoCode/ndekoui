'use client';

import { useState } from 'react';

import { UserRoundPlusIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';

import { DoneStep } from './_parts/done-step';
import { emailProblemOf } from './_parts/email';
import { EmailField } from './_parts/email-field';
import { PasswordField } from './_parts/password-field';
import {
  areMet,
  levelOf,
  RuleList,
  rulesOf,
  StrengthMeter,
} from './_parts/password-rules';
import { useAfter } from './_parts/timing';

const WORK_MS = 1100;

function passwordProblemOf(password: string, email: string) {
  if (password === '') {
    return 'Choose a password';
  }
  const rules = rulesOf(password, email);
  if (!areMet(rules)) {
    return 'Meet every rule below first';
  }
  return null;
}

export default function AuthKit03() {
  const [step, setStep] = useState<'form' | 'done'>('form');
  const [isCreating, setIsCreating] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const rules = rulesOf(password, email);
  const level = levelOf(password, rules);

  useAfter(isCreating, WORK_MS, () => {
    setIsCreating(false);
    setStep('done');
  });

  function changeEmail(text: string) {
    setEmail(text);
    setEmailError(null);
  }

  function changePassword(text: string) {
    setPassword(text);
    setPasswordError(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCreating) {
      return;
    }
    const emailProblem = emailProblemOf(email);
    const passwordProblem = passwordProblemOf(password, email);
    const hasEmail = emailProblem === null;
    const hasPassword = passwordProblem === null;
    setEmailError(emailProblem);
    setPasswordError(passwordProblem);
    setIsCreating(hasEmail && hasPassword);
  }

  function startOver() {
    setEmail('');
    setPassword('');
    setStep('form');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'done' && (
          <DoneStep
            title='Your account is ready'
            action='Create another account'
            onAction={startOver}
          >
            We sent a confirmation to{' '}
            <span className='text-foreground [overflow-wrap:anywhere]'>
              {email}
            </span>
            . You can start before opening it.
          </DoneStep>
        )}
        {step === 'form' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <UserRoundPlusIcon />
                </AuthMark>
              }
              title='Create your Halden account'
            >
              The rules check themselves off as you type.
            </AuthHead>
            <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
              <EmailField
                label='Email'
                value={email}
                error={emailError}
                readOnly={isCreating}
                onValueChange={changeEmail}
              />
              <PasswordField
                label='Password'
                value={password}
                error={passwordError}
                autoComplete='new-password'
                readOnly={isCreating}
                onValueChange={changePassword}
              >
                <StrengthMeter level={level} />
              </PasswordField>
              <RuleList rules={rules} />
              <SubmitButton
                label='Create account'
                workingLabel='Creating account'
                isWorking={isCreating}
              />
            </form>
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
