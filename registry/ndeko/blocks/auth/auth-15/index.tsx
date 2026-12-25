'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  MapPinIcon,
  MountainIcon,
} from '@/registry/ndeko/lib/icons';
import { ErrorPresence, SubmitButton } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field } from '@/registry/ndeko/ui/field';
import { Segments } from '@/registry/ndeko/ui/segments';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';
import { Wash } from '@/registry/ndeko/ui/wash';

import {
  CHECK_MS,
  CODE_LENGTH,
  PREVIEW_CODE,
  PRODUCT_NAME,
  SCREENS,
  WALKS,
  type Screen,
} from './data';
import { CodeSlots, Keypad } from './keypad';
import {
  BrandLine,
  PreviewNote,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { Phone } from './phone';
import { emailProblemOf, requiredProblemOf } from './rules';

type CodeStage = 'unsent' | 'sent' | 'done';

type WelcomeScreenProps = {
  onNext: () => void;
};

function WelcomeScreen({ onNext }: WelcomeScreenProps) {
  return (
    <>
      <div className='relative isolate -mx-6 -mt-4 flex flex-1 flex-col justify-end gap-2 overflow-hidden px-6 pb-6'>
        <Wash shape='cover' />
        {WALKS.map((walk) => (
          <div
            key={walk.name}
            className='bg-card hairline-ring ring-border flex items-center gap-3 rounded-xl p-3'
          >
            <span
              aria-hidden='true'
              className='keycap-3d text-primary-ink flex size-9 shrink-0 items-center justify-center rounded-lg'
            >
              <MapPinIcon className='size-4' />
            </span>
            <div className='min-w-0'>
              <p className='truncate text-[13px] font-medium'>{walk.name}</p>
              <p className='text-muted-foreground truncate text-xs'>
                {walk.line}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className='flex flex-col gap-4 pt-5'>
        <div className='flex flex-col gap-1.5'>
          <h2 className='text-xl font-semibold text-balance'>
            Find the next walk
          </h2>
          <p className='text-muted-foreground text-[13px] text-pretty'>
            Routes near you, sorted by how long you have.
          </p>
        </div>
        <Button size='lg' onClick={onNext} className='w-full'>
          Get started
        </Button>
      </div>
    </>
  );
}

type BackButtonProps = {
  label: string;
  onClick: () => void;
};

function BackButton({ label, onClick }: BackButtonProps) {
  return (
    <Button
      variant='ghost'
      size='icon'
      aria-label={label}
      onClick={onClick}
      className='-ml-2 lg:invisible'
    >
      <ArrowLeftIcon />
    </Button>
  );
}

export default function Auth15() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [codeStage, setCodeStage] = useState<CodeStage>('unsent');
  const [isChecking, setIsChecking] = useState(false);
  const name = useField();
  const email = useField();
  const code = useField();
  const { focusProblem } = usePageFocus();

  useDelay(isChecking, CHECK_MS, () => {
    setIsChecking(false);
    if (code.value === PREVIEW_CODE) {
      setCodeStage('done');
      return;
    }
    code.change('');
    code.setError('That code does not match');
  });

  function sendCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nameProblem = requiredProblemOf(name.value, 'Enter your name');
    const emailProblem = emailProblemOf(email.value);
    name.setError(nameProblem);
    email.setError(emailProblem);
    if (nameProblem || emailProblem) {
      focusProblem();
      return;
    }
    code.change('');
    setCodeStage('sent');
    setScreen('code');
  }

  function typeDigit(digit: string) {
    const isFull = code.value.length === CODE_LENGTH;
    if (isFull) {
      return;
    }
    const next = code.value + digit;
    code.change(next);
    if (next.length === CODE_LENGTH) {
      setIsChecking(true);
    }
  }

  function deleteDigit() {
    code.change(code.value.slice(0, -1));
  }

  function startAgain() {
    name.change('');
    email.change('');
    code.change('');
    setCodeStage('unsent');
    setScreen('welcome');
  }

  return (
    <div
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col items-center gap-8 px-4 py-8'
    >
      <div className='flex flex-col items-center gap-3 text-center'>
        <BrandLine name={PRODUCT_NAME}>
          <MountainIcon className='size-4' />
        </BrandLine>
        <h1 className='text-2xl font-semibold text-balance sm:text-3xl'>
          Three taps to the first walk
        </h1>
      </div>
      <Segments
        value={screen}
        segments={SCREENS}
        onValueChange={setScreen}
        label='Screen shown'
        className='lg:hidden'
      />
      <main className='flex w-full max-w-5xl flex-1 items-center justify-center gap-6 lg:gap-8'>
        <Phone label='Welcome screen' isCurrent={screen === 'welcome'}>
          <WelcomeScreen onNext={() => setScreen('account')} />
        </Phone>
        <Phone label='Account screen' isCurrent={screen === 'account'}>
          <BackButton
            label='Back to the welcome screen'
            onClick={() => setScreen('welcome')}
          />
          <div className='flex flex-col gap-1.5 pt-3 pb-6'>
            <h2 className='text-xl font-semibold'>Create your account</h2>
            <p className='text-muted-foreground text-[13px]'>
              We send a short code to check your email.
            </p>
          </div>
          <form
            noValidate
            onSubmit={sendCode}
            className='flex flex-1 flex-col gap-4'
          >
            <TextField
              label='First name'
              autoComplete='given-name'
              placeholder='Oriane'
              field={name}
            />
            <TextField
              label='Email'
              type='email'
              autoComplete='email'
              placeholder='name@company.com'
              field={email}
            />
            <SubmitButton
              label='Send my code'
              workingLabel='Sending'
              isWorking={false}
              className='mt-auto'
            />
          </form>
        </Phone>
        <Phone label='Code screen' isCurrent={screen === 'code'}>
          {codeStage === 'done' && (
            <>
              <div className='flex flex-1 flex-col items-center justify-center gap-4 text-center'>
                <StatusOrb tone='success' />
                <h2 className='text-xl font-semibold text-balance'>
                  {`Lace up, ${name.value.trim()}`}
                </h2>
                <p className='text-muted-foreground text-[13px]'>
                  Three walks near you are saved for today.
                </p>
              </div>
              <Button
                variant='outline'
                size='lg'
                onClick={startAgain}
                className='w-full'
              >
                Start again
              </Button>
            </>
          )}
          {codeStage === 'sent' && (
            <>
              <BackButton
                label='Back to the account screen'
                onClick={() => setScreen('account')}
              />
              <div className='flex flex-col gap-1.5 pt-3 pb-5'>
                <h2 className='text-xl font-semibold'>Type the code</h2>
                <p className='text-muted-foreground truncate text-[13px]'>
                  {`Sent to ${email.value.trim()}`}
                </p>
              </div>
              <CodeSlots code={code.value} hasError={code.error !== null} />
              <Field className='block min-h-7 text-center'>
                <ErrorPresence error={code.error} />
              </Field>
              <PreviewNote text='This preview accepts' secret={PREVIEW_CODE} />
              <div className='mt-auto'>
                <Keypad
                  isLocked={isChecking}
                  onDigit={typeDigit}
                  onDelete={deleteDigit}
                />
              </div>
            </>
          )}
          {codeStage === 'unsent' && (
            <div className='flex flex-1 flex-col items-center justify-center gap-4 text-center'>
              <h2 className='text-xl font-semibold text-balance'>
                No code yet
              </h2>
              <p className='text-muted-foreground text-[13px] text-pretty'>
                Fill in the account screen and the keypad opens here.
              </p>
              <Button
                variant='outline'
                onClick={() => setScreen('account')}
                className='lg:hidden'
              >
                Go to the account screen
              </Button>
            </div>
          )}
        </Phone>
      </main>
    </div>
  );
}
