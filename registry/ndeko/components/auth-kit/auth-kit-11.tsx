'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { KeyIcon, MailIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { emailProblemOf } from './_parts/email';
import { EmailField } from './_parts/email-field';
import { ResendAction } from './_parts/resend-action';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const WORK_MS = 1000;

const CHECKS = [
  'Look in the spam folder',
  'Try the address on your last invoice',
  'Ask your administrator if you use single sign-on',
];

export default function AuthKit11() {
  const [step, setStep] = useState<'form' | 'sent'>('form');
  const [isSending, setIsSending] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  useAfter(isSending, WORK_MS, () => {
    setIsSending(false);
    setStep('sent');
  });

  function changeEmail(text: string) {
    setEmail(text);
    setError(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) {
      return;
    }
    const problem = emailProblemOf(email);
    setError(problem);
    setIsSending(problem === null);
  }

  function changeAddress() {
    setHasMoved(true);
    setStep('form');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'sent' && (
          <>
            <div role='status'>
              <AuthHead
                mark={<StatusOrb tone='info' glyph={<MailIcon />} />}
                title='Check your inbox'
              >
                If an account uses{' '}
                <span className='text-foreground [overflow-wrap:anywhere]'>
                  {email}
                </span>
                , a reset link is on its way. We say the same thing for every
                address, so nobody can test who has an account.
              </AuthHead>
            </div>
            <div className='bg-foreground/[0.03] rounded-lg p-4 text-[13px]'>
              <h3 className='font-medium'>Nothing after a few minutes</h3>
              <ul className='text-muted-foreground mt-2 flex list-disc flex-col gap-1 ps-4'>
                {CHECKS.map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ul>
            </div>
            <div className='flex flex-col gap-2'>
              <ResendAction
                label='Send it again'
                onResend={() =>
                  toast.success('Another email would be on its way')
                }
              />
              <StepAction isQuiet onAction={changeAddress}>
                Use another email
              </StepAction>
            </div>
          </>
        )}
        {step === 'form' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <KeyIcon />
                </AuthMark>
              }
              title='Forgot your password'
            >
              Tell us your email and we send a link to choose a new one.
            </AuthHead>
            <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
              <EmailField
                label='Email'
                value={email}
                error={error}
                readOnly={isSending}
                autoFocus={hasMoved}
                onValueChange={changeEmail}
              />
              <SubmitButton
                label='Send reset link'
                workingLabel='Sending link'
                isWorking={isSending}
              />
              <StepAction
                isQuiet
                onAction={() => toast('The sign in screen would open here')}
              >
                Back to sign in
              </StepAction>
            </form>
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
