'use client';

import { useId, useState } from 'react';

import { PasswordCheckIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Label } from '@/registry/ndeko/ui/label';
import { SelectedMark } from '@/registry/ndeko/ui/selected-mark';
import { Switch } from '@/registry/ndeko/ui/switch';

import { AccountChip } from './_parts/account-chip';
import { DoneStep } from './_parts/done-step';
import { PasswordField } from './_parts/password-field';
import { areMet, RuleList, rulesOf } from './_parts/password-rules';
import { useAfter } from './_parts/timing';

const WORK_MS = 1100;

const EMAIL = 'theo.marchand@halden.example';

const MISMATCH = 'The two passwords are different';

function passwordProblemOf(password: string) {
  const rules = rulesOf(password, EMAIL);
  if (areMet(rules)) {
    return null;
  }
  return 'Meet every rule below first';
}

function repeatProblemOf(password: string, repeat: string) {
  if (repeat === '') {
    return 'Type the password a second time';
  }
  if (password !== repeat) {
    return MISMATCH;
  }
  return null;
}

function earlyProblemOf(password: string, repeat: string) {
  if (password.startsWith(repeat)) {
    return null;
  }
  return MISMATCH;
}

function sessionLineOf(signsOut: boolean) {
  if (signsOut) {
    return 'Every other device has been signed out.';
  }
  return 'Your other devices stay signed in.';
}

export default function AuthKit12() {
  const switchId = useId();
  const [step, setStep] = useState<'form' | 'done'>('form');
  const [isSaving, setIsSaving] = useState(false);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [repeat, setRepeat] = useState('');
  const [repeatError, setRepeatError] = useState<string | null>(null);
  const [signsOut, setSignsOut] = useState(true);
  const isMatching = repeat !== '' && password === repeat;

  useAfter(isSaving, WORK_MS, () => {
    setIsSaving(false);
    setStep('done');
  });

  function changePassword(text: string) {
    setPassword(text);
    setPasswordError(null);
    setRepeatError(earlyProblemOf(text, repeat));
  }

  function changeRepeat(text: string) {
    setRepeat(text);
    setRepeatError(earlyProblemOf(password, text));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }
    const passwordProblem = passwordProblemOf(password);
    const repeatProblem = repeatProblemOf(password, repeat);
    const hasPassword = passwordProblem === null;
    const hasRepeat = repeatProblem === null;
    setPasswordError(passwordProblem);
    setRepeatError(repeatProblem);
    setIsSaving(hasPassword && hasRepeat);
  }

  function startOver() {
    setPassword('');
    setRepeat('');
    setStep('form');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'done' && (
          <DoneStep
            title='Password changed'
            action='Change it again'
            onAction={startOver}
          >
            {sessionLineOf(signsOut)}
          </DoneStep>
        )}
        {step === 'form' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <PasswordCheckIcon />
                </AuthMark>
              }
              title='Choose a new password'
            >
              The old one stops working as soon as you save.
            </AuthHead>
            <AccountChip name='Theo Marchand' email={EMAIL} />
            <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
              <PasswordField
                label='New password'
                value={password}
                error={passwordError}
                autoComplete='new-password'
                readOnly={isSaving}
                onValueChange={changePassword}
              >
                <RuleList rules={rulesOf(password, EMAIL)} className='pt-3' />
              </PasswordField>
              <PasswordField
                label='Repeat the password'
                value={repeat}
                error={repeatError}
                autoComplete='new-password'
                readOnly={isSaving}
                onValueChange={changeRepeat}
              >
                <Fold open={isMatching}>
                  <p
                    role='status'
                    className='text-success-foreground flex items-center gap-1.5 pt-1.5 text-xs'
                  >
                    <SelectedMark />
                    Both passwords match
                  </p>
                </Fold>
              </PasswordField>
              <div className='flex items-center justify-between gap-4'>
                <Label
                  htmlFor={switchId}
                  className='text-[13px] font-normal text-pretty'
                >
                  Sign out my other devices
                </Label>
                <Switch
                  id={switchId}
                  checked={signsOut}
                  onCheckedChange={(next) => setSignsOut(next)}
                />
              </div>
              <SubmitButton
                label='Save new password'
                workingLabel='Saving'
                isWorking={isSaving}
              />
            </form>
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
