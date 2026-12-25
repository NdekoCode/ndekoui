'use client';

import { useState } from 'react';

import {
  AuthCard,
  AuthHead,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { QrCode } from '@/registry/ndeko/ui/qr-code';

import { CodeCheckField, useCodeCheck } from './_parts/code-check';
import { DoneStep } from './_parts/done-step';
import { PreviewNote } from './_parts/preview-note';

const PREVIEW_CODE = '135790';

const SETUP_KEY = 'K7QXM2VD5TRB4HWC';

const SETUP_KEY_LABEL = 'K7QX M2VD 5TRB 4HWC';

const SETUP_URI =
  'otpauth://totp/Halden:zola.mbeki@halden.example?secret=K7QXM2VD5TRB4HWC&issuer=Halden';

const STEP_NUMBER =
  'bg-foreground/[0.06] flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-medium tabular-nums';

type SetupStepProps = {
  number: number;
  title: string;
  children: React.ReactNode;
};

function SetupStep({ number, title, children }: SetupStepProps) {
  return (
    <li className='flex gap-3'>
      <span aria-hidden='true' className={STEP_NUMBER}>
        {number}
      </span>
      <div className='flex min-w-0 flex-1 flex-col gap-3 pt-0.5'>
        <h3 className='text-[13px] font-medium text-pretty'>{title}</h3>
        {children}
      </div>
    </li>
  );
}

export default function AuthKit13() {
  const [step, setStep] = useState<'set-up' | 'done'>('set-up');
  const check = useCodeCheck(PREVIEW_CODE, () => setStep('done'));

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    check.submit();
  }

  function startOver() {
    check.reset();
    setStep('set-up');
  }

  return (
    <AuthCard className='max-w-lg'>
      <StepSwap stepKey={step}>
        {step === 'done' && (
          <DoneStep
            title='Two-factor sign in is on'
            action='Set up again'
            onAction={startOver}
          >
            From now on we ask for a code from your app after your password.
          </DoneStep>
        )}
        {step === 'set-up' && (
          <>
            <AuthHead title='Add an authenticator app'>
              It shows a new code every thirty seconds, even offline.
            </AuthHead>
            <form noValidate onSubmit={submit} className='flex flex-col gap-6'>
              <ol className='flex flex-col gap-6'>
                <SetupStep
                  number={1}
                  title='Scan this code with your authenticator app'
                >
                  <div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
                    <QrCode
                      value={SETUP_URI}
                      label='QR code that adds Halden to your authenticator app'
                      className='hairline-ring ring-border size-44 self-center'
                    />
                    <div className='flex min-w-0 flex-1 flex-col gap-2'>
                      <p className='text-muted-foreground text-xs text-pretty'>
                        No camera at hand? Type this key in the app instead.
                      </p>
                      <div className='bg-foreground/[0.04] flex items-center gap-2 rounded-lg py-1.5 pr-1.5 pl-3'>
                        <code className='min-w-0 flex-1 font-mono text-xs break-words'>
                          {SETUP_KEY_LABEL}
                        </code>
                        <CopyButton
                          text={SETUP_KEY}
                          label='Copy the setup key'
                        />
                      </div>
                    </div>
                  </div>
                </SetupStep>
                <SetupStep number={2} title='Type the code the app shows now'>
                  <div className='max-w-80'>
                    <CodeCheckField check={check} label='Six digit code' />
                  </div>
                </SetupStep>
              </ol>
              <SubmitButton
                label='Turn on two-factor sign in'
                workingLabel='Checking the code'
                isWorking={check.isChecking}
              />
            </form>
            <PreviewNote
              text='The setup key is made up. The code this preview accepts is'
              secret={PREVIEW_CODE}
            />
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
