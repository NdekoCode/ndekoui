'use client';

import { useState } from 'react';

import { SendIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { StepSwap, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Wash } from '@/registry/ndeko/ui/wash';

import { JOIN_MS, PRODUCT_NAME } from './data';
import {
  BrandLine,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { PlaceCard } from './place-card';
import { emailProblemOf } from './rules';

type Step = 'form' | 'joined';

const STEP_TEXTS: Record<Step, { title: string; line: string }> = {
  form: {
    title: 'Folded letters, sent the slow way',
    line: 'Paperkite prints and posts the letters you type. We open to a few people at a time.',
  },
  joined: {
    title: 'You are on the list',
    line: 'We write once, on the day your turn comes. Bring friends along to get there sooner.',
  },
};

export default function Auth12() {
  const [step, setStep] = useState<Step>('form');
  const [isJoining, setIsJoining] = useState(false);
  const email = useField();
  const { focusProblem, focusTitle } = usePageFocus();
  const text = STEP_TEXTS[step];
  const ownEmail = email.value.trim().toLowerCase();

  useDelay(isJoining, JOIN_MS, () => {
    setIsJoining(false);
    setStep('joined');
    focusTitle();
  });

  function join(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isJoining) {
      return;
    }
    const problem = emailProblemOf(email.value);
    email.setError(problem);
    if (problem) {
      focusProblem();
      return;
    }
    setIsJoining(true);
  }

  function leave() {
    email.change('');
    setStep('form');
    focusTitle();
  }

  return (
    <div
      data-auth-page='true'
      className='bg-background text-foreground relative isolate flex min-h-dvh w-full flex-col px-4 py-6 sm:px-8'
    >
      <Wash shape='top' />
      <header className='flex justify-center'>
        <BrandLine name={PRODUCT_NAME}>
          <SendIcon className='size-4' />
        </BrandLine>
      </header>
      <main className='mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 py-12'>
        <div aria-live='polite' className='flex flex-col gap-3 text-center'>
          <h1
            tabIndex={-1}
            className='text-2xl font-semibold text-balance outline-none sm:text-3xl'
          >
            {text.title}
          </h1>
          <p className='text-muted-foreground text-sm text-pretty'>
            {text.line}
          </p>
        </div>
        <AnimatedSize contentClassName='relative'>
          <StepSwap stepKey={step}>
            {step === 'joined' && (
              <>
                <PlaceCard email={ownEmail} />
                <div className='text-muted-foreground flex flex-wrap items-center justify-center gap-x-1 text-xs'>
                  <span className='max-w-full truncate'>
                    {`Joined as ${ownEmail}.`}
                  </span>
                  <Button
                    variant='link'
                    onClick={leave}
                    className='h-auto px-0 text-xs'
                  >
                    Leave the list
                  </Button>
                </div>
              </>
            )}
            {step === 'form' && (
              <form noValidate onSubmit={join} className='flex flex-col gap-4'>
                <TextField
                  label='Email'
                  type='email'
                  autoComplete='email'
                  placeholder='name@company.com'
                  field={email}
                  readOnly={isJoining}
                />
                <SubmitButton
                  label='Join the waitlist'
                  workingLabel='Saving your place'
                  isWorking={isJoining}
                />
                <p className='text-muted-foreground text-center text-xs'>
                  One email when it is your turn, nothing else.
                </p>
              </form>
            )}
          </StepSwap>
        </AnimatedSize>
      </main>
    </div>
  );
}
