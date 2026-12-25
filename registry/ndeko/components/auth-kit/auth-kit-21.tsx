'use client';

import { useState } from 'react';

import {
  ChevronRightIcon,
  KeyIcon,
  LockIcon,
  MailIcon,
  UserShieldIcon,
} from '@/registry/ndeko/lib/icons';
import { FOCUS_RING } from '@/registry/ndeko/lib/recipes';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  clockOf,
  StepSwap,
  SubmitButton,
  useCountdown,
} from '@/registry/ndeko/ui/auth-card';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { DoneStep } from './_parts/done-step';
import { PasswordField } from './_parts/password-field';
import { PreviewNote } from './_parts/preview-note';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const LOCK_SECONDS = 45;

const WORK_MS = 900;

const TRIES = 3;

const PREVIEW_PASSWORD = 'Harbour-lane-42';

const WAY_OUT =
  'hover:bg-foreground/5 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors duration-150';

const WAYS_OUT = [
  {
    icon: MailIcon,
    title: 'Email me an unlock link',
    detail: 'Opens the account right away',
    sentLine: 'Open the email we just sent. The lock ends as soon as you do.',
  },
  {
    icon: KeyIcon,
    title: 'Choose a new password',
    detail: 'If you forgot the old one',
    sentLine: 'Follow the email we just sent to choose a new password.',
  },
  {
    icon: UserShieldIcon,
    title: 'Ask an administrator',
    detail: 'They can unlock it from their side',
    sentLine: 'Your administrators have your request. You hear back by email.',
  },
];

type WayOut = (typeof WAYS_OUT)[number];

type Step = 'locked' | 'password' | 'sent' | 'done';

function shownStepOf(step: Step, seconds: number) {
  const hasRunOut = step === 'locked' && seconds === 0;
  if (hasRunOut) {
    return 'password';
  }
  return step;
}

function triesLineOf(tries: number) {
  if (tries === 1) {
    return 'Wrong password. One try left before the next lock';
  }
  return `Wrong password. ${tries} tries left`;
}

type WayOutRowProps = {
  way: WayOut;
  onPick: (way: WayOut) => void;
};

function WayOutRow({ way, onPick }: WayOutRowProps) {
  return (
    <li>
      <button
        type='button'
        className={cn(WAY_OUT, FOCUS_RING)}
        onClick={() => onPick(way)}
      >
        <way.icon className='text-muted-foreground size-4 shrink-0' />
        <span className='flex min-w-0 flex-1 flex-col'>
          <span className='text-[13px] font-medium'>{way.title}</span>
          <span className='text-muted-foreground text-xs'>{way.detail}</span>
        </span>
        <ChevronRightIcon className='text-muted-foreground size-4 shrink-0' />
      </button>
    </li>
  );
}

export default function AuthKit21() {
  const [step, setStep] = useState<Step>('locked');
  const [wayOut, setWayOut] = useState(WAYS_OUT[0]);
  const [seconds, setSeconds] = useCountdown(LOCK_SECONDS);
  const [tries, setTries] = useState(TRIES);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const shownStep = shownStepOf(step, seconds);

  function lock() {
    setSeconds(LOCK_SECONDS);
    setTries(TRIES);
    setPassword('');
    setError(null);
    setStep('locked');
  }

  useAfter(isChecking, WORK_MS, () => {
    setIsChecking(false);
    if (password === PREVIEW_PASSWORD) {
      setStep('done');
      return;
    }
    const left = tries - 1;
    if (left === 0) {
      lock();
      return;
    }
    setTries(left);
    setError(triesLineOf(left));
  });

  function changePassword(text: string) {
    setPassword(text);
    setError(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password === '') {
      setError('Enter your password');
      return;
    }
    setIsChecking(true);
  }

  function pick(way: WayOut) {
    setWayOut(way);
    setStep('sent');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={shownStep}>
        {shownStep === 'locked' && (
          <>
            <AuthHead
              mark={<StatusOrb tone='warning' glyph={<LockIcon />} />}
              title='Too many tries'
            >
              We locked the account for a moment. Your work is safe and nobody
              got in.
            </AuthHead>
            <div className='bg-foreground/[0.03] flex flex-col items-center rounded-lg px-4 py-4'>
              <span className='text-muted-foreground text-xs'>
                You can try again in
              </span>
              <span
                role='timer'
                className='text-3xl font-semibold tracking-tight tabular-nums'
              >
                {clockOf(seconds)}
              </span>
            </div>
            <div className='flex flex-col gap-1'>
              <h3 className='text-muted-foreground text-xs font-medium'>
                Or do not wait
              </h3>
              <ul className='-mx-3 flex flex-col'>
                {WAYS_OUT.map((way) => (
                  <WayOutRow key={way.title} way={way} onPick={pick} />
                ))}
              </ul>
            </div>
          </>
        )}
        {shownStep === 'password' && (
          <>
            <AuthHead title='You can try again'>
              Three tries before the next lock.
            </AuthHead>
            <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
              <PasswordField
                label='Password'
                value={password}
                error={error}
                autoComplete='current-password'
                readOnly={isChecking}
                onValueChange={changePassword}
              />
              <SubmitButton
                label='Sign in'
                workingLabel='Checking'
                isWorking={isChecking}
              />
            </form>
            <PreviewNote
              text='The password this preview accepts is'
              secret={PREVIEW_PASSWORD}
            />
          </>
        )}
        {shownStep === 'sent' && (
          <>
            <div role='status'>
              <AuthHead mark={<StatusOrb tone='info' />} title='Request sent'>
                {wayOut.sentLine}
              </AuthHead>
            </div>
            <StepAction onAction={() => setStep('locked')}>
              Back to the countdown
            </StepAction>
          </>
        )}
        {shownStep === 'done' && (
          <DoneStep
            title='Unlocked, welcome back'
            action='Lock it again'
            onAction={lock}
          >
            We emailed you about the failed tries, in case they were not yours.
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}
