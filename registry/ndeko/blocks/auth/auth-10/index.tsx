'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  CheckIcon,
  UmbrellaIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import {
  clockOf,
  StepSwap,
  SubmitButton,
  useCountdown,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import {
  JOURNEY,
  PRODUCT_NAME,
  RESEND_SECONDS,
  sentLineOf,
  WORK_MS,
  type Stage,
} from './data';
import { InboxWindow } from './inbox';
import {
  BrandLine,
  StepTitle,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { PasswordField, RuleList } from './password-field';
import { emailProblemOf, passwordProblemOf } from './rules';

function dotToneOf(isPast: boolean, isCurrent: boolean) {
  if (isPast) {
    return 'bg-success/10 text-success-foreground';
  }
  if (isCurrent) {
    return 'bg-primary text-primary-foreground';
  }
  return 'bg-foreground/[0.04] text-muted-foreground';
}

function labelToneOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'text-foreground font-medium';
  }
  return 'text-muted-foreground';
}

function currentMarkOf(isCurrent: boolean) {
  if (isCurrent) {
    return 'step';
  }
  return undefined;
}

function resendLabelOf(seconds: number) {
  if (seconds === 0) {
    return 'Send a new link';
  }
  return `New link in ${clockOf(seconds)}`;
}

function repeatedProblemOf(isSame: boolean) {
  if (isSame) {
    return null;
  }
  return 'The two passwords are different';
}

type JourneyProps = {
  current: Stage;
};

function Journey({ current }: JourneyProps) {
  const isFinished = current === 'done';
  const currentIndex = JOURNEY.findIndex(({ stage }) => stage === current);

  return (
    <ol
      aria-label='Password reset'
      className='flex flex-wrap items-center gap-x-5 gap-y-2'
    >
      {JOURNEY.map(({ stage, label }, index) => {
        const isCurrent = stage === current;
        const isPast = index < currentIndex || isFinished;
        return (
          <li
            key={stage}
            aria-current={currentMarkOf(isCurrent)}
            className='flex items-center gap-2'
          >
            <span
              aria-hidden='true'
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors duration-200',
                dotToneOf(isPast, isCurrent)
              )}
            >
              <Swap swapKey={String(isPast)}>
                {isPast && <CheckIcon className='size-3.5' />}
                {!isPast && index + 1}
              </Swap>
            </span>
            <span
              className={cn(
                'text-[13px] transition-colors duration-200 max-sm:sr-only',
                labelToneOf(isCurrent)
              )}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function Auth10() {
  const [stage, setStage] = useState<Stage>('forgot');
  const [hasMoved, setHasMoved] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [sentCount, setSentCount] = useState(0);
  const [seconds, setSeconds] = useCountdown();
  const email = useField();
  const password = useField();
  const repeated = useField();
  const { focusProblem } = usePageFocus();
  const shownEmail = email.value.trim();

  function markSent() {
    setSentCount(sentCount + 1);
    setSeconds(RESEND_SECONDS);
    setStage('sent');
  }

  useDelay(isWorking, WORK_MS, () => {
    setIsWorking(false);
    setHasMoved(true);
    if (stage === 'choose') {
      setStage('done');
      return;
    }
    markSent();
  });

  function askLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isWorking) {
      return;
    }
    const problem = emailProblemOf(email.value);
    email.setError(problem);
    if (problem) {
      focusProblem();
      return;
    }
    setIsWorking(true);
  }

  function savePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isWorking) {
      return;
    }
    const isSame = password.value === repeated.value;
    const passwordProblem = passwordProblemOf(password.value);
    password.setError(passwordProblem);
    repeated.setError(repeatedProblemOf(isSame));
    if (passwordProblem || !isSame) {
      focusProblem();
      return;
    }
    setIsWorking(true);
  }

  function openLink() {
    password.change('');
    repeated.change('');
    setStage('choose');
  }

  function startAgain() {
    setHasMoved(true);
    setStage('forgot');
  }

  return (
    <div
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col gap-10 px-4 py-6 sm:px-8'
    >
      <header className='mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4'>
        <BrandLine name={PRODUCT_NAME}>
          <UmbrellaIcon className='size-4' />
        </BrandLine>
        <Journey current={stage} />
      </header>
      <main className='mx-auto grid w-full max-w-5xl flex-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16'>
        <AnimatedSize contentClassName='relative'>
          <StepSwap stepKey={stage}>
            {stage === 'forgot' && (
              <>
                <StepTitle title='Forgot your password?' takesFocus={hasMoved}>
                  Tell us the email you sign in with and we send a link.
                </StepTitle>
                <form
                  noValidate
                  onSubmit={askLink}
                  className='flex flex-col gap-4'
                >
                  <TextField
                    label='Email'
                    type='email'
                    autoComplete='username'
                    placeholder='name@company.com'
                    field={email}
                    readOnly={isWorking}
                  />
                  <SubmitButton
                    label='Send the link'
                    workingLabel='Sending the link'
                    isWorking={isWorking}
                  />
                </form>
              </>
            )}
            {stage === 'sent' && (
              <>
                <StepTitle title='Check your inbox' takesFocus>
                  We wrote to{' '}
                  <span className='text-foreground font-medium break-all'>
                    {shownEmail}
                  </span>
                  {`. ${sentLineOf(sentCount)} Press the button inside the email to go on.`}
                </StepTitle>
                <div className='flex flex-wrap gap-2'>
                  <Button
                    variant='outline'
                    size='lg'
                    disabled={seconds > 0}
                    focusableWhenDisabled
                    onClick={markSent}
                  >
                    <span className='tabular-nums'>
                      {resendLabelOf(seconds)}
                    </span>
                  </Button>
                  <Button variant='ghost' size='lg' onClick={startAgain}>
                    <ArrowLeftIcon />
                    Use another email
                  </Button>
                </div>
              </>
            )}
            {stage === 'choose' && (
              <>
                <StepTitle title='Choose a new password' takesFocus>
                  Every other device is signed out once you save it.
                </StepTitle>
                <form
                  noValidate
                  onSubmit={savePassword}
                  className='flex flex-col gap-4'
                >
                  <PasswordField
                    label='New password'
                    autoComplete='new-password'
                    field={password}
                    readOnly={isWorking}
                  />
                  <RuleList password={password.value} />
                  <PasswordField
                    label='Repeat it'
                    autoComplete='new-password'
                    field={repeated}
                    readOnly={isWorking}
                  />
                  <SubmitButton
                    label='Save password'
                    workingLabel='Saving password'
                    isWorking={isWorking}
                  />
                </form>
              </>
            )}
            {stage === 'done' && (
              <>
                <StatusOrb tone='success' />
                <StepTitle title='All set' takesFocus>
                  Your new password works from now on. The link in the email is
                  closed.
                </StepTitle>
                <Button size='lg' onClick={startAgain} className='w-full'>
                  Back to the start
                </Button>
              </>
            )}
          </StepSwap>
        </AnimatedSize>
        <InboxWindow stage={stage} email={shownEmail} onOpenLink={openLink} />
      </main>
    </div>
  );
}
