'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { MailIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';

import { CodeCheckField, useCodeCheck } from './_parts/code-check';
import { DoneStep } from './_parts/done-step';
import { emailProblemOf } from './_parts/email';
import { EmailField } from './_parts/email-field';
import { PreviewNote } from './_parts/preview-note';
import { ResendAction } from './_parts/resend-action';
import { StepAction } from './_parts/step-action';

const PREVIEW_CODE = '482913';

type Step = 'code' | 'email' | 'done';

export default function AuthKit04() {
  const [step, setStep] = useState<Step>('code');
  const [hasMoved, setHasMoved] = useState(false);
  const [email, setEmail] = useState('ravi.osei@halden.example');
  const [draft, setDraft] = useState('');
  const [draftError, setDraftError] = useState<string | null>(null);
  const check = useCodeCheck(PREVIEW_CODE, () => setStep('done'));

  function openCode() {
    check.reset();
    setHasMoved(true);
    setStep('code');
  }

  function submitCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    check.submit();
  }

  function resend() {
    check.reset();
    toast.success('A new code would be on its way');
  }

  function openEmail() {
    setDraft(email);
    setDraftError(null);
    setStep('email');
  }

  function changeDraft(text: string) {
    setDraft(text);
    setDraftError(null);
  }

  function submitDraft(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = emailProblemOf(draft);
    setDraftError(problem);
    if (problem !== null) {
      return;
    }
    setEmail(draft.trim());
    openCode();
  }

  return (
    <AuthCard>
      <StepSwap stepKey={step}>
        {step === 'code' && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <MailIcon />
                </AuthMark>
              }
              title='Check your email'
            >
              We sent a six digit code to{' '}
              <span className='text-foreground [overflow-wrap:anywhere]'>
                {email}
              </span>
            </AuthHead>
            <form
              noValidate
              onSubmit={submitCode}
              className='flex flex-col gap-4'
            >
              <CodeCheckField check={check} label='Code' autoFocus={hasMoved} />
              <SubmitButton
                label='Confirm code'
                workingLabel='Checking'
                isWorking={check.isChecking}
              />
            </form>
            <div className='flex flex-col gap-2'>
              <ResendAction label='Send a new code' onResend={resend} />
              <StepAction isQuiet onAction={openEmail}>
                Use another email
              </StepAction>
            </div>
            <PreviewNote
              text='This preview sends no email. The code it accepts is'
              secret={PREVIEW_CODE}
            />
          </>
        )}
        {step === 'email' && (
          <>
            <AuthHead title='Where should the code go'>
              The code we already sent stops working.
            </AuthHead>
            <form
              noValidate
              onSubmit={submitDraft}
              className='flex flex-col gap-4'
            >
              <EmailField
                label='Email'
                value={draft}
                error={draftError}
                autoFocus
                onValueChange={changeDraft}
              />
              <SubmitButton
                label='Send code'
                workingLabel='Sending code'
                isWorking={false}
              />
              <StepAction isQuiet onAction={openCode}>
                Back to the code
              </StepAction>
            </form>
          </>
        )}
        {step === 'done' && (
          <DoneStep
            title='Email confirmed'
            action='Start again'
            onAction={openCode}
          >
            <span className='[overflow-wrap:anywhere]'>{email}</span> now
            belongs to your account.
          </DoneStep>
        )}
      </StepSwap>
    </AuthCard>
  );
}
