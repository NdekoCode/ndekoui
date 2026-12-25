'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { BoxIcon, MailIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';

import { AccountChip } from './_parts/account-chip';
import { DoneStep } from './_parts/done-step';
import { emailProblemOf } from './_parts/email';
import { EmailField } from './_parts/email-field';
import { PasswordField } from './_parts/password-field';
import { PreviewNote } from './_parts/preview-note';
import { useAfter } from './_parts/timing';

const WORK_MS = 1000;

const KNOWN_EMAIL = 'zola.mbeki@halden.example';

const PREVIEW_PASSWORD = 'Harbour-lane-42';

type Step = 'password' | 'email' | 'done';

function nameOf(email: string) {
  if (email === KNOWN_EMAIL) {
    return 'Zola Mbeki';
  }
  return 'Halden account';
}

export default function AuthKit02() {
  const [step, setStep] = useState<Step>('password');
  const [hasMoved, setHasMoved] = useState(false);
  const [email, setEmail] = useState(KNOWN_EMAIL);
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useAfter(isChecking, WORK_MS, () => {
    setIsChecking(false);
    if (password === PREVIEW_PASSWORD) {
      setStep('done');
      return;
    }
    setHasFailed(true);
    setPasswordError('That password is not right');
  });

  function openPassword() {
    setPassword('');
    setPasswordError(null);
    setHasFailed(false);
    setHasMoved(true);
    setStep('password');
  }

  function changePassword(text: string) {
    setPassword(text);
    setPasswordError(null);
  }

  function submitPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isChecking) {
      return;
    }
    if (password === '') {
      setPasswordError('Enter your password');
      return;
    }
    setPasswordError(null);
    setIsChecking(true);
  }

  function changeDraft(text: string) {
    setDraft(text);
    setDraftError(null);
  }

  function submitDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = emailProblemOf(draft);
    setDraftError(problem);
    if (problem !== null) {
      return;
    }
    setEmail(draft.trim());
    openPassword();
  }

  function switchEmail() {
    setDraft('');
    setDraftError(null);
    setStep('email');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'password' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <BoxIcon />
                </AuthMark>
              }
              title='Welcome back'
            >
              One step left to open your workspace.
            </AuthHead>
            <AccountChip name={nameOf(email)} email={email}>
              <Button
                type='button'
                variant='ghost'
                disabled={isChecking}
                className='text-primary-ink px-2.5'
                onClick={switchEmail}
              >
                Change
              </Button>
            </AccountChip>
            <form
              noValidate
              onSubmit={submitPassword}
              className='flex flex-col'
            >
              <PasswordField
                label='Password'
                value={password}
                error={passwordError}
                autoComplete='current-password'
                readOnly={isChecking}
                autoFocus={hasMoved}
                aside={
                  <Button
                    type='button'
                    variant='link'
                    className='h-auto px-0 text-xs'
                    onClick={() => toast('The reset screen would open here')}
                  >
                    Forgot password
                  </Button>
                }
                onValueChange={changePassword}
              />
              <SubmitButton
                label='Sign in'
                workingLabel='Checking'
                isWorking={isChecking}
                className='mt-4'
              />
              <Fold open={hasFailed}>
                <div className='pt-4'>
                  <Button
                    type='button'
                    variant='outline'
                    size='lg'
                    className='w-full'
                    onClick={() =>
                      toast.success('A sign in link would be on its way')
                    }
                  >
                    <MailIcon />
                    Email me a sign in link
                  </Button>
                </div>
              </Fold>
            </form>
            <PreviewNote
              text='The password this preview accepts is'
              secret={PREVIEW_PASSWORD}
            />
          </>
        )}
        {step === 'email' && (
          <>
            <AuthHead title='Use another email'>
              We look up the account, then ask for its password.
            </AuthHead>
            <form
              noValidate
              onSubmit={submitDraft}
              className='flex flex-col gap-4'
            >
              <EmailField
                label='Email'
                value={draft}
                error={draftError}
                autoFocus
                onValueChange={changeDraft}
              />
              <SubmitButton
                label='Continue'
                workingLabel='Continue'
                isWorking={false}
              />
              <Button
                type='button'
                variant='ghost'
                size='lg'
                onClick={openPassword}
              >
                <span className='min-w-0 truncate'>Back to {email}</span>
              </Button>
            </form>
          </>
        )}
        {step === 'done' && (
          <DoneStep
            title='You are signed in'
            action='Sign out'
            onAction={openPassword}
          >
            <span className='[overflow-wrap:anywhere]'>{email}</span> is active
            on this device.
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}
