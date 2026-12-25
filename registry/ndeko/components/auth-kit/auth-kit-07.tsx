'use client';

import { useState } from 'react';

import { BoxIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { StepSwap, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Skeleton } from '@/registry/ndeko/ui/skeleton';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { AccountChip } from './_parts/account-chip';
import { useAfter } from './_parts/timing';

const WORK_MS = 1200;

const LEAVE_MS = 1800;

const EMAIL = 'imani.keza@fernhollow.example';

const STAGE =
  'bg-background hairline-ring ring-border relative flex h-[28rem] w-full min-w-0 max-w-4xl flex-col overflow-hidden rounded-xl';

const PROMPT =
  'bg-popover hairline-ring ring-border absolute inset-x-3 bottom-3 rounded-xl p-4 shadow-[0_12px_32px_-8px_rgb(0_0_0/0.2)] transition-[opacity,translate] duration-200 ease-(--ease-out-strong) motion-reduce:transition-opacity sm:inset-x-auto sm:top-16 sm:right-4 sm:bottom-auto sm:w-80';

const PROMPT_SHUT =
  'pointer-events-none translate-y-2 opacity-0 motion-reduce:translate-y-0 sm:-translate-y-2';

type PromptState = 'offered' | 'working' | 'signed-in' | 'closed';

function isPromptOpen(state: PromptState, isSettled: boolean) {
  if (state === 'signed-in') {
    return !isSettled;
  }
  return state !== 'closed';
}

function stepKeyOf(isSignedIn: boolean) {
  if (isSignedIn) {
    return 'signed-in';
  }
  return 'offer';
}

function PageLines() {
  return (
    <div aria-hidden='true' className='flex flex-1 flex-col gap-3 p-4 sm:p-6'>
      <Skeleton className='h-6 w-2/5 animate-none' />
      <Skeleton className='h-3 w-3/5 animate-none' />
      <Skeleton className='h-3 w-1/2 animate-none' />
      <Skeleton className='mt-3 h-40 w-full animate-none rounded-lg' />
    </div>
  );
}

export default function AuthKit07() {
  const [state, setState] = useState<PromptState>('offered');
  const [isSettled, setIsSettled] = useState(false);
  const isSignedIn = state === 'signed-in';
  const isShown = isPromptOpen(state, isSettled);

  useAfter(state === 'working', WORK_MS, () => setState('signed-in'));
  useAfter(isSignedIn, LEAVE_MS, () => setIsSettled(true));

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('working');
  }

  function offer() {
    setIsSettled(false);
    setState('offered');
  }

  function close() {
    if (isSignedIn) {
      setIsSettled(true);
      return;
    }
    setState('closed');
  }

  return (
    <div className={STAGE}>
      <header className='border-border flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4'>
        <span className='flex items-center gap-2 text-sm font-semibold'>
          <BoxIcon className='size-4' />
          Halden
        </span>
        {isSignedIn && (
          <Button
            type='button'
            variant='ghost'
            className='gap-2 px-2'
            onClick={offer}
          >
            <Avatar seed={EMAIL} className='size-6' />
            Sign out
          </Button>
        )}
        {!isSignedIn && (
          <Button
            type='button'
            variant='outline'
            disabled={isShown}
            onClick={offer}
          >
            Sign in
          </Button>
        )}
      </header>
      <PageLines />
      <section
        aria-label='Quick sign in'
        inert={!isShown}
        className={cn(PROMPT, !isShown && PROMPT_SHUT)}
      >
        <div className='mb-3 flex items-center justify-between gap-3'>
          <h2 className='text-[13px] font-medium'>Use your saved account</h2>
          <Button
            type='button'
            variant='ghost'
            size='icon-sm'
            aria-label='Close quick sign in'
            onClick={close}
          >
            <XIcon />
          </Button>
        </div>
        <AnimatedSize contentClassName='relative'>
          <StepSwap stepKey={stepKeyOf(isSignedIn)}>
            {isSignedIn && (
              <div role='status' className='flex items-center gap-3 py-1'>
                <StatusOrb tone='success' size='sm' />
                <p className='text-[13px] font-medium'>Welcome back, Imani</p>
              </div>
            )}
            {!isSignedIn && (
              <form onSubmit={submit} className='flex flex-col gap-3'>
                <AccountChip name='Imani Keza' email={EMAIL} />
                <SubmitButton
                  label='Continue as Imani'
                  workingLabel='Signing in'
                  isWorking={state === 'working'}
                />
                <p className='text-muted-foreground text-xs text-pretty'>
                  Halden receives your name, email and picture.
                </p>
              </form>
            )}
          </StepSwap>
        </AnimatedSize>
      </section>
    </div>
  );
}
