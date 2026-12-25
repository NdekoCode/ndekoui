'use client';

import { useState } from 'react';

import { MonitorIcon, SmartphoneIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  StepSwap,
  SubmitButton,
  useCountdown,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import {
  APPROVE_MS,
  CODE_SECONDS,
  codeAt,
  codeProblemOf,
  LINK_PAGE,
  PERSON,
  PRODUCT_NAME,
  screenOf,
  type Answer,
  type Screen,
} from './data';
import {
  BrandLine,
  StepTitle,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { Television } from './television';

type Step = 'type' | 'confirm' | 'finished';

const ANNOUNCEMENTS: Record<Screen, string> = {
  waiting: '',
  expired: 'The code on the television has expired',
  denied: 'The television was refused',
  'signed-in': 'The television is signed in',
};

type FinishedTitleProps = {
  isSignedIn: boolean;
};

function FinishedTitle({ isSignedIn }: FinishedTitleProps) {
  if (isSignedIn) {
    return (
      <StepTitle title='Look at your television' takesFocus>
        It is signed in as you. You can put this phone down.
      </StepTitle>
    );
  }
  return (
    <StepTitle title='Television refused' takesFocus>
      It stays signed out. If you did not ask for this, nothing else is needed.
    </StepTitle>
  );
}

export default function Auth16() {
  const [answer, setAnswer] = useState<Answer>('waiting');
  const [turn, setTurn] = useState(0);
  const [seconds, setSeconds] = useCountdown(CODE_SECONDS);
  const [step, setStep] = useState<Step>('type');
  const [hasMoved, setHasMoved] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const code = useField();
  const { focusProblem } = usePageFocus();
  const screen = screenOf(answer, seconds);
  const isLive = screen === 'waiting';

  useDelay(isApproving, APPROVE_MS, () => {
    setIsApproving(false);
    setAnswer('signed-in');
    setStep('finished');
  });

  function showNewCode() {
    setTurn(turn + 1);
    setSeconds(CODE_SECONDS);
    code.change('');
    setIsApproving(false);
    setAnswer('waiting');
    setStep('type');
  }

  function check(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = codeProblemOf(code.value, turn, screen);
    code.setError(problem);
    if (problem) {
      focusProblem();
      return;
    }
    setHasMoved(true);
    setStep('confirm');
  }

  function approve(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsApproving(true);
  }

  function refuse() {
    setAnswer('denied');
    setStep('finished');
  }

  return (
    <div
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col gap-8 px-4 py-6 sm:px-8'
    >
      <LiveRegion message={ANNOUNCEMENTS[screen]} />
      <header className='mx-auto w-full max-w-6xl'>
        <BrandLine name={PRODUCT_NAME}>
          <MonitorIcon className='size-4' />
        </BrandLine>
      </header>
      <main className='mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_25rem]'>
        <Television
          screen={screen}
          turn={turn}
          seconds={seconds}
          onNewCode={showNewCode}
        />
        <div className='flex flex-col items-center gap-3'>
          <p className='text-muted-foreground flex items-center gap-1.5 text-xs'>
            <SmartphoneIcon className='size-3.5' />
            {`On your phone, ${LINK_PAGE}`}
          </p>
          <AuthCard>
            <StepSwap stepKey={step}>
              {step === 'type' && (
                <>
                  <StepTitle title='Link a television' takesFocus={hasMoved}>
                    Type the code you see on the big screen.
                  </StepTitle>
                  <form
                    noValidate
                    onSubmit={check}
                    className='flex flex-col gap-4'
                  >
                    <TextField
                      label='Code'
                      placeholder='FERN-0000'
                      hint='Four letters and four digits. The hyphen is optional.'
                      field={code}
                    />
                    <SubmitButton
                      label='Continue'
                      workingLabel='Checking'
                      isWorking={false}
                    />
                  </form>
                </>
              )}
              {step === 'confirm' && (
                <>
                  <StepTitle title='Is this your television?' takesFocus>
                    Approve only if you can see it right now.
                  </StepTitle>
                  <dl className='bg-foreground/[0.035] grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 rounded-lg p-4 text-[13px]'>
                    <dt className='text-muted-foreground'>Device</dt>
                    <dd className='truncate text-right font-medium'>
                      Living room television
                    </dd>
                    <dt className='text-muted-foreground'>Code</dt>
                    <dd className='text-right font-medium tabular-nums'>
                      {codeAt(turn)}
                    </dd>
                    <dt className='text-muted-foreground'>Signs in as</dt>
                    <dd className='truncate text-right font-medium'>
                      {PERSON}
                    </dd>
                  </dl>
                  {isLive && (
                    <form onSubmit={approve} className='flex flex-col gap-2'>
                      <SubmitButton
                        label='Approve'
                        workingLabel='Signing the television in'
                        isWorking={isApproving}
                      />
                      <Button
                        type='button'
                        variant='outline'
                        size='lg'
                        disabled={isApproving}
                        onClick={refuse}
                        className='w-full'
                      >
                        Refuse
                      </Button>
                    </form>
                  )}
                  {!isLive && (
                    <>
                      <p className='text-muted-foreground text-[13px] text-pretty'>
                        The code expired while you were here. Ask the television
                        for a new one.
                      </p>
                      <Button
                        variant='outline'
                        size='lg'
                        onClick={showNewCode}
                        className='w-full'
                      >
                        Get a new code
                      </Button>
                    </>
                  )}
                </>
              )}
              {step === 'finished' && (
                <>
                  <FinishedTitle isSignedIn={answer === 'signed-in'} />
                  <Button
                    variant='outline'
                    size='lg'
                    onClick={showNewCode}
                    className='w-full'
                  >
                    Link again
                  </Button>
                </>
              )}
            </StepSwap>
          </AuthCard>
        </div>
      </main>
    </div>
  );
}
