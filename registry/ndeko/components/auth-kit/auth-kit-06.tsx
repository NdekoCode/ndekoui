'use client';

import { useState } from 'react';

import {
  FingerprintIcon,
  LockIcon,
  MonitorSmartphoneIcon,
} from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { DoneStep } from './_parts/done-step';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const DEVICE_MS = 3200;

const FACT_TILE =
  'bg-foreground/[0.05] text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md [&>svg]:size-4';

const RING =
  'border-primary/40 absolute inset-0 animate-ping rounded-full border motion-reduce:hidden';

const FACTS = [
  {
    icon: FingerprintIcon,
    title: 'Unlock like your phone',
    detail: 'Your face, your fingerprint or the screen lock.',
  },
  {
    icon: LockIcon,
    title: 'Nothing to type or leak',
    detail: 'The key stays on your device. We keep only its public half.',
  },
  {
    icon: MonitorSmartphoneIcon,
    title: 'Follows your devices',
    detail: 'Your password manager can carry it to the next one.',
  },
];

type Step = 'intro' | 'waiting' | 'created' | 'failed';

export default function AuthKit06() {
  const [step, setStep] = useState<Step>('intro');

  useAfter(step === 'waiting', DEVICE_MS, () => setStep('created'));

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'intro' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <FingerprintIcon />
                </AuthMark>
              }
              title='Sign in without a password'
            >
              A passkey replaces it on this device.
            </AuthHead>
            <ul className='flex flex-col gap-4'>
              {FACTS.map((fact) => (
                <li key={fact.title} className='flex items-start gap-3'>
                  <span aria-hidden='true' className={FACT_TILE}>
                    <fact.icon />
                  </span>
                  <span className='flex min-w-0 flex-col'>
                    <span className='text-[13px] font-medium'>
                      {fact.title}
                    </span>
                    <span className='text-muted-foreground text-xs text-pretty'>
                      {fact.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <Button
              type='button'
              size='lg'
              className='w-full'
              onClick={() => setStep('waiting')}
            >
              Create a passkey
            </Button>
          </>
        )}
        {step === 'waiting' && (
          <>
            <div role='status'>
              <AuthHead
                mark={
                  <span className='relative flex size-14 items-center justify-center'>
                    <span aria-hidden='true' className={RING} />
                    <FingerprintIcon className='text-primary-ink size-8' />
                  </span>
                }
                title='Waiting for your device'
              >
                Follow the prompt from your browser, then unlock as usual.
              </AuthHead>
            </div>
            <StepAction onAction={() => setStep('failed')}>Cancel</StepAction>
          </>
        )}
        {step === 'created' && (
          <DoneStep
            title='Passkey created'
            action='Create another passkey'
            onAction={() => setStep('intro')}
          >
            Next time, choose your account and unlock this device.
          </DoneStep>
        )}
        {step === 'failed' && (
          <>
            <div role='alert'>
              <AuthHead
                mark={<StatusOrb tone='error' />}
                title='No passkey was created'
              >
                The prompt was closed before it finished. Nothing changed on
                your account.
              </AuthHead>
            </div>
            <div className='flex flex-col gap-2'>
              <Button
                type='button'
                size='lg'
                className='w-full'
                onClick={() => setStep('waiting')}
              >
                Try again
              </Button>
              <StepAction isQuiet onAction={() => setStep('intro')}>
                Not now
              </StepAction>
            </div>
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
