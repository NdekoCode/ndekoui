'use client';

import { useState } from 'react';

import { CheckIcon, TicketIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Swap } from '@/registry/ndeko/ui/chat-motion';

import { emailProblemOf } from './_parts/email';
import { EmailField } from './_parts/email-field';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const WORK_MS = 1000;

const FIRST_PLACE = 212;

const PLACES_PER_INVITE = 20;

const MAX_INVITES = 3;

function inviteProblemOf(invite: string, email: string, invited: string[]) {
  const typed = invite.trim();
  if (typed === '') {
    return 'Enter their email';
  }
  const problem = emailProblemOf(typed);
  if (problem !== null) {
    return problem;
  }
  if (typed === email) {
    return 'That is your own email';
  }
  if (invited.includes(typed)) {
    return 'You already invited this person';
  }
  return null;
}

function leftLineOf(invites: number) {
  const left = MAX_INVITES - invites;
  if (left === 0) {
    return 'You used your three invitations.';
  }
  if (left === 1) {
    return 'One invitation left.';
  }
  return `${left} invitations left.`;
}

export default function AuthKit19() {
  const [step, setStep] = useState<'form' | 'joined'>('form');
  const [isJoining, setIsJoining] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [invited, setInvited] = useState<string[]>([]);
  const [invite, setInvite] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const inviteCount = invited.length;
  const place = FIRST_PLACE - inviteCount * PLACES_PER_INVITE;

  useAfter(isJoining, WORK_MS, () => {
    setIsJoining(false);
    setStep('joined');
  });

  function changeEmail(text: string) {
    setEmail(text);
    setEmailError(null);
  }

  function join(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isJoining) {
      return;
    }
    const problem = emailProblemOf(email);
    setEmailError(problem);
    setIsJoining(problem === null);
  }

  function changeInvite(text: string) {
    setInvite(text);
    setInviteError(null);
  }

  function sendInvite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = inviteProblemOf(invite, email.trim(), invited);
    setInviteError(problem);
    if (problem !== null) {
      return;
    }
    setInvited([...invited, invite.trim()]);
    setInvite('');
  }

  function leave() {
    setEmail('');
    setInvited([]);
    setInvite('');
    setInviteError(null);
    setStep('form');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'joined' && (
          <>
            <div className='flex flex-col items-center gap-1 text-center'>
              <h2 className='text-muted-foreground text-[13px]'>
                Your place in line
              </h2>
              <p
                role='status'
                className='text-5xl font-semibold tracking-tight tabular-nums'
              >
                <Swap swapKey={String(place)}>{place}</Swap>
              </p>
              <p className='text-muted-foreground mt-1 text-[13px] text-pretty'>
                Illustrative number. We write to{' '}
                <span className='text-foreground [overflow-wrap:anywhere]'>
                  {email}
                </span>{' '}
                when it is your turn.
              </p>
            </div>
            <div className='border-border flex flex-col gap-4 border-t pt-5'>
              <div className='flex flex-col gap-0.5'>
                <h3 className='text-[13px] font-medium'>
                  Bring a colleague, move up {PLACES_PER_INVITE} places
                </h3>
                <p className='text-muted-foreground text-xs'>
                  {leftLineOf(inviteCount)}
                </p>
              </div>
              {inviteCount > 0 && (
                <ul className='flex flex-col gap-1.5 text-[13px]'>
                  {invited.map((friend) => (
                    <li
                      key={friend}
                      className='flex items-center gap-2 transition-opacity duration-200 starting:opacity-0'
                    >
                      <CheckIcon className='text-success-foreground size-4 shrink-0' />
                      <span className='min-w-0 truncate'>{friend}</span>
                    </li>
                  ))}
                </ul>
              )}
              {inviteCount < MAX_INVITES && (
                <form
                  noValidate
                  onSubmit={sendInvite}
                  className='flex flex-col gap-3'
                >
                  <EmailField
                    label='Their email'
                    value={invite}
                    error={inviteError}
                    onValueChange={changeInvite}
                  />
                  <SubmitButton
                    label='Send invitation'
                    workingLabel='Sending'
                    isWorking={false}
                  />
                </form>
              )}
            </div>
            <StepAction isQuiet onAction={leave}>
              Leave the list
            </StepAction>
          </>
        )}
        {step === 'form' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <TicketIcon />
                </AuthMark>
              }
              title='Halden opens a few teams at a time'
            >
              Leave your email and keep your place in line.
            </AuthHead>
            <form noValidate onSubmit={join} className='flex flex-col gap-4'>
              <EmailField
                label='Email'
                value={email}
                error={emailError}
                readOnly={isJoining}
                onValueChange={changeEmail}
              />
              <SubmitButton
                label='Join the waitlist'
                workingLabel='Saving your place'
                isWorking={isJoining}
              />
            </form>
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
