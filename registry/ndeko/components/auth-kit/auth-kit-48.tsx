'use client';

import { useEffect, useState } from 'react';

import {
  CheckIcon,
  ClockIcon,
  LaptopIcon,
  LoaderCircleIcon,
  MapPinIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  ErrorPresence,
  StepSwap,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { emailProblemOf } from './_parts/account-kit';

const TASK_MS = 900;

const EMAIL = 'ines@fernhollow.example';

const FACT = 'flex items-start gap-3 px-3 py-2';

const FACT_ICON = 'text-muted-foreground mt-px size-4 shrink-0';

const TASKS = [
  { doing: 'Signing that device out', done: 'That device is signed out' },
  {
    doing: 'Closing its open sessions',
    done: 'Its open sessions are closed',
  },
  { doing: 'Pausing your 2 API keys', done: 'Your 2 API keys are paused' },
];

type Phase = 'asking' | 'recognised' | 'securing' | 'sent';

function taskToneOf(isReached: boolean) {
  if (isReached) {
    return 'text-foreground';
  }
  return 'text-muted-foreground';
}

function emailMismatchOf(email: string) {
  const problem = emailProblemOf(email);
  if (problem) {
    return problem;
  }
  const typed = email.trim().toLowerCase();
  if (typed !== EMAIL) {
    return 'This is not the email of the account';
  }
  return null;
}

function SignInFacts() {
  return (
    <dl className='bg-foreground/[0.03] flex flex-col rounded-lg py-1.5 text-[13px]'>
      <div className={FACT}>
        <LaptopIcon className={FACT_ICON} />
        <dt className='sr-only'>Device</dt>
        <dd>Browser on a Windows computer</dd>
      </div>
      <div className={FACT}>
        <MapPinIcon className={FACT_ICON} />
        <dt className='sr-only'>Place</dt>
        <dd className='text-pretty'>Near Rotterdam, Netherlands</dd>
      </div>
      <div className={FACT}>
        <ClockIcon className={FACT_ICON} />
        <dt className='sr-only'>Time</dt>
        <dd className='tabular-nums'>Today at 03:12, your time</dd>
      </div>
    </dl>
  );
}

type TaskLineProps = {
  task: (typeof TASKS)[number];
  isDone: boolean;
  isCurrent: boolean;
};

function TaskLine({ task, isDone, isCurrent }: TaskLineProps) {
  const isReached = isDone || isCurrent;

  return (
    <li
      className={cn(
        'flex items-center gap-2.5 transition-colors duration-200',
        taskToneOf(isReached)
      )}
    >
      <span className='flex size-4 shrink-0 items-center justify-center'>
        {isDone && <CheckIcon className='text-success-foreground size-4' />}
        {isCurrent && (
          <LoaderCircleIcon className='text-muted-foreground size-4 animate-spin' />
        )}
        {!isReached && (
          <span className='bg-foreground/20 size-1.5 rounded-full' />
        )}
      </span>
      {isDone && task.done}
      {!isDone && task.doing}
    </li>
  );
}

type ConfirmationProps = {
  title: string;
  action: string;
  onAction: () => void;
  children: React.ReactNode;
};

function Confirmation({
  title,
  action,
  onAction,
  children,
}: ConfirmationProps) {
  return (
    <>
      <DrawnCheck tone='success' className='self-center' />
      <div role='status' className='flex flex-col gap-1.5 text-center'>
        <h2 className='text-lg font-semibold text-balance'>{title}</h2>
        <p className='text-muted-foreground text-[13px] text-pretty'>
          {children}
        </p>
      </div>
      <Button variant='outline' size='lg' onClick={onAction}>
        {action}
      </Button>
    </>
  );
}

type SecuringStepProps = {
  onSent: () => void;
};

function SecuringStep({ onSent }: SecuringStepProps) {
  const [doneCount, setDoneCount] = useState(0);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const isSecured = doneCount === TASKS.length;

  useEffect(() => {
    if (isSecured) {
      return;
    }
    const timer = setTimeout(() => setDoneCount(doneCount + 1), TASK_MS);
    return () => clearTimeout(timer);
  }, [doneCount, isSecured]);

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = emailMismatchOf(email);
    setError(problem);
    if (!problem) {
      onSent();
    }
  }

  function changeEmail(value: string) {
    setEmail(value);
    setError(null);
  }

  return (
    <>
      <AuthHead title='Securing your account'>
        Then choose a new password, the old one no longer works.
      </AuthHead>
      <ul
        aria-live='polite'
        className='bg-foreground/[0.03] flex flex-col gap-3 rounded-lg p-3 text-[13px]'
      >
        {TASKS.map((task, index) => (
          <TaskLine
            key={task.doing}
            task={task}
            isDone={index < doneCount}
            isCurrent={index === doneCount}
          />
        ))}
      </ul>
      <form noValidate onSubmit={send} className='flex flex-col gap-4'>
        <Field invalid={error !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Confirm your email</FieldLabel>
          <Input
            type='email'
            autoComplete='email'
            placeholder={EMAIL}
            value={email}
            onValueChange={changeEmail}
          />
          <ErrorPresence error={error} />
        </Field>
        <Button type='submit' size='lg' disabled={!isSecured}>
          Send me a password link
        </Button>
      </form>
    </>
  );
}

export default function AuthKit48() {
  const [phase, setPhase] = useState<Phase>('asking');

  return (
    <AuthCard footer='The place comes from the network address and can be a few cities off.'>
      <StepSwap stepKey={phase}>
        {phase === 'asking' && (
          <>
            <AuthHead title='Was this you?'>
              Someone signed in to {EMAIL} on a device we had not seen before.
            </AuthHead>
            <SignInFacts />
            <div className='flex flex-col gap-2'>
              <Button size='lg' onClick={() => setPhase('recognised')}>
                Yes, it was me
              </Button>
              <Button
                variant='outline'
                size='lg'
                onClick={() => setPhase('securing')}
              >
                No, secure my account
              </Button>
            </div>
          </>
        )}
        {phase === 'recognised' && (
          <Confirmation
            title='Good, nothing changes'
            action='Wait, it was not me'
            onAction={() => setPhase('securing')}
          >
            We remember this device and will not ask about it again.
          </Confirmation>
        )}
        {phase === 'securing' && (
          <SecuringStep onSent={() => setPhase('sent')} />
        )}
        {phase === 'sent' && (
          <Confirmation
            title='Your account is locked down'
            action='Back to the notice'
            onAction={() => setPhase('asking')}
          >
            Open the link we sent to {EMAIL} to choose a new password. It works
            for 30 minutes.
          </Confirmation>
        )}
      </StepSwap>
    </AuthCard>
  );
}
