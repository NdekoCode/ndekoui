'use client';

import { Fragment, useState } from 'react';

import { MonitorIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  ErrorPresence,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import {
  OTPField,
  OTPFieldInput,
  OTPFieldSeparator,
} from '@/registry/ndeko/ui/otp-field';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { DoneStep } from './_parts/done-step';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const CHECK_MS = 1000;

const CODE_LENGTH = 8;

const SEPARATOR_AFTER = 3;

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

const DEVICE_CODE = 'HLDN7K4P';

const DEVICE_CODE_LABEL = 'HLDN-7K4P';

const SCREEN =
  'bg-foreground text-background flex flex-col items-center gap-1 rounded-lg px-4 py-5 text-center';

const DETAILS = [
  { term: 'Device', detail: 'Living room TV' },
  { term: 'Place', detail: 'Goma, DR Congo' },
  { term: 'Asks for', detail: 'Watching your shared boards' },
];

type Step = 'code' | 'confirm' | 'allowed' | 'refused';

function uppercase(text: string) {
  return text.toUpperCase();
}

export default function AuthKit17() {
  const [step, setStep] = useState<Step>('code');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  useAfter(isChecking, CHECK_MS, () => {
    setIsChecking(false);
    if (code !== DEVICE_CODE) {
      setError('No device is waiting with this code');
      return;
    }
    setStep('confirm');
  });

  function changeCode(text: string) {
    setCode(text);
    setError(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (code.length < CODE_LENGTH) {
      setError('Enter the eight characters on the screen');
      return;
    }
    setIsChecking(true);
  }

  function startOver() {
    setCode('');
    setError(null);
    setStep('code');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'code' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <MonitorIcon />
                </AuthMark>
              }
              title='Connect a device'
            >
              Type the code it shows. You will not need your password on it.
            </AuthHead>
            <div className={SCREEN}>
              <span className='text-xs opacity-70'>
                On the TV in this preview
              </span>
              <span className='font-mono text-xl font-medium'>
                {DEVICE_CODE_LABEL}
              </span>
            </div>
            <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
              <Field invalid={error !== null} className='gap-0'>
                <FieldLabel className='mb-1.5'>Code on the screen</FieldLabel>
                <OTPField
                  length={CODE_LENGTH}
                  value={code}
                  validationType='alphanumeric'
                  normalizeValue={uppercase}
                  autoComplete='off'
                  readOnly={isChecking}
                  onValueChange={(text) => changeCode(text)}
                  onValueComplete={() => setIsChecking(true)}
                  className='justify-between gap-1'
                >
                  {SLOTS.map((index) => (
                    <Fragment key={index}>
                      <OTPFieldInput
                        aria-label={`Character ${index + 1} of ${CODE_LENGTH}`}
                        className='size-7.5 sm:size-9'
                      />
                      {index === SEPARATOR_AFTER && <OTPFieldSeparator />}
                    </Fragment>
                  ))}
                </OTPField>
                <ErrorPresence error={error} />
              </Field>
              <SubmitButton
                label='Find the device'
                workingLabel='Looking for it'
                isWorking={isChecking}
              />
            </form>
          </>
        )}
        {step === 'confirm' && (
          <>
            <AuthHead title='Is this your device'>
              Allow it only if you are looking at it right now.
            </AuthHead>
            <dl className='hairline-ring ring-border divide-border divide-y rounded-lg text-[13px]'>
              {DETAILS.map(({ term, detail }) => (
                <div
                  key={term}
                  className='flex items-start justify-between gap-4 px-3 py-2.5'
                >
                  <dt className='text-muted-foreground shrink-0'>{term}</dt>
                  <dd className='min-w-0 text-end font-medium text-pretty'>
                    {detail}
                  </dd>
                </div>
              ))}
            </dl>
            <div className='flex flex-col gap-2'>
              <Button
                type='button'
                size='lg'
                className='w-full'
                onClick={() => setStep('allowed')}
              >
                Allow this device
              </Button>
              <StepAction onAction={() => setStep('refused')}>
                It is not mine
              </StepAction>
            </div>
          </>
        )}
        {step === 'allowed' && (
          <DoneStep
            title='Look at your TV'
            action='Connect another device'
            onAction={startOver}
          >
            It is signed in. You can disconnect it from your account at any
            time.
          </DoneStep>
        )}
        {step === 'refused' && (
          <>
            <div role='status'>
              <AuthHead
                mark={<StatusOrb tone='error' />}
                title='Device refused'
              >
                The code no longer works. If somebody sent it to you, they
                wanted access to your account.
              </AuthHead>
            </div>
            <StepAction onAction={startOver}>Enter another code</StepAction>
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
