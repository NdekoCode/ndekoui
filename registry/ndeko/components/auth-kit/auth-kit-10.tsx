'use client';

import { useId, useState } from 'react';

import { LockIcon, ShieldCheckIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { Field } from '@/registry/ndeko/ui/field';
import { Label } from '@/registry/ndeko/ui/label';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { AccountChip } from './_parts/account-chip';
import { DoneStep } from './_parts/done-step';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const REDIRECT_MS = 1600;

const ORGANIZATION = 'Fernhollow';

const EMAIL = 'joel.banza@fernhollow.example';

type Step = 'notice' | 'redirecting' | 'asking' | 'asked' | 'done';

function stepKeyOf(step: Step) {
  if (step === 'redirecting') {
    return 'notice';
  }
  return step;
}

function AllowedMethod({ name }: { name: string }) {
  return (
    <li className='flex items-center gap-3 px-3 py-2.5'>
      <ShieldCheckIcon className='text-success-foreground size-4 shrink-0' />
      <span className='min-w-0 flex-1 truncate font-medium'>{name}</span>
      <span className='text-muted-foreground shrink-0 text-xs'>Required</span>
    </li>
  );
}

function BlockedMethod({ name }: { name: string }) {
  return (
    <li className='flex items-center gap-3 px-3 py-2.5'>
      <LockIcon className='text-muted-foreground size-4 shrink-0' />
      <span className='text-muted-foreground min-w-0 flex-1 truncate'>
        {name}
      </span>
      <span className='text-muted-foreground shrink-0 text-xs'>Turned off</span>
    </li>
  );
}

export default function AuthKit10() {
  const reasonId = useId();
  const [step, setStep] = useState<Step>('notice');
  const [reason, setReason] = useState('');
  const stepKey = stepKeyOf(step);
  const isRedirecting = step === 'redirecting';
  const hasNoReason = reason.trim() === '';

  useAfter(isRedirecting, REDIRECT_MS, () => setStep('done'));

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStep('redirecting');
  }

  function goBack() {
    setStep('notice');
  }

  function ask() {
    setReason('');
    setStep('asking');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={stepKey}>
        {stepKey === 'notice' && (
          <>
            <AuthHead
              mark={<CompanyMark seed={ORGANIZATION} size='lg' />}
              title={`${ORGANIZATION} asks for single sign-on`}
            >
              An administrator chose how people sign in. Your password still
              exists, it no longer opens this workspace.
            </AuthHead>
            <AccountChip name='Joel Banza' email={EMAIL} />
            <ul
              aria-label='Ways to sign in'
              className='hairline-ring ring-border divide-border divide-y rounded-lg text-[13px]'
            >
              <AllowedMethod name='Fernhollow single sign-on' />
              <BlockedMethod name='Password' />
              <BlockedMethod name='Email code' />
            </ul>
            <form onSubmit={submit}>
              <SubmitButton
                label={`Continue with ${ORGANIZATION}`}
                workingLabel={`Opening ${ORGANIZATION}`}
                isWorking={isRedirecting}
              />
            </form>
            <StepAction isQuiet disabled={isRedirecting} onAction={ask}>
              Ask for an exception
            </StepAction>
          </>
        )}
        {stepKey === 'asking' && (
          <>
            <AuthHead title='Ask for an exception'>
              Your administrators see this message with your name and email.
            </AuthHead>
            <Field className='gap-0'>
              <Label htmlFor={reasonId} className='mb-1.5'>
                Why single sign-on does not work for you
              </Label>
              <Textarea
                id={reasonId}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder='I am a contractor without a staff account'
                className='min-h-24'
              />
            </Field>
            <div className='flex flex-col gap-2'>
              <Button
                type='button'
                size='lg'
                className='w-full'
                disabled={hasNoReason}
                onClick={() => setStep('asked')}
              >
                Send to administrators
              </Button>
              <StepAction isQuiet onAction={goBack}>
                Back
              </StepAction>
            </div>
          </>
        )}
        {stepKey === 'asked' && (
          <DoneStep
            title='Request sent'
            action='Back to sign in'
            onAction={goBack}
          >
            You get an email at{' '}
            <span className='text-foreground [overflow-wrap:anywhere]'>
              {EMAIL}
            </span>{' '}
            when an administrator answers.
          </DoneStep>
        )}
        {stepKey === 'done' && (
          <DoneStep
            title={`Welcome to ${ORGANIZATION}`}
            action='Sign out'
            onAction={goBack}
          >
            Signed in through your staff account.
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}
