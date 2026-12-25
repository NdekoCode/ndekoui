'use client';

import { useState } from 'react';

import { Building2Icon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { SelectedMark } from '@/registry/ndeko/ui/selected-mark';

import { DoneStep } from './_parts/done-step';
import { emailProblemOf } from './_parts/email';
import { EmailField } from './_parts/email-field';
import { PreviewNote } from './_parts/preview-note';
import { StepAction } from './_parts/step-action';
import { useAfter } from './_parts/timing';

const REDIRECT_MS = 1600;

type Organization = {
  name: string;
  domain?: string;
  provider: string;
};

const ORGANIZATIONS: Organization[] = [
  {
    name: 'Fernhollow',
    domain: 'fernhollow.example',
    provider: 'Fernhollow staff portal',
  },
  {
    name: 'Tarn and Ash',
    domain: 'tarnandash.example',
    provider: 'Studio directory',
  },
];

const NO_ORGANIZATION: Organization = {
  name: 'your organization',
  provider: 'its sign in page',
};

type Step = 'email' | 'redirecting' | 'done';

function stepKeyOf(isDone: boolean) {
  if (isDone) {
    return 'done';
  }
  return 'email';
}

function organizationOf(email: string) {
  const trimmed = email.trim();
  const at = trimmed.indexOf('@');
  if (at === -1) {
    return undefined;
  }
  const domain = trimmed.slice(at + 1).toLowerCase();
  return ORGANIZATIONS.find((organization) => organization.domain === domain);
}

function actionLabelOf(organization: Organization | undefined) {
  if (!organization) {
    return 'Continue';
  }
  return `Continue with ${organization.name}`;
}

function ssoProblemOf(email: string) {
  const problem = emailProblemOf(email);
  if (problem !== null) {
    return problem;
  }
  if (!organizationOf(email)) {
    return 'No organization has set up single sign-on for this domain';
  }
  return null;
}

export default function AuthKit09() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState(NO_ORGANIZATION);
  const found = organizationOf(email);
  const isRedirecting = step === 'redirecting';
  const isDone = step === 'done';

  useAfter(isRedirecting, REDIRECT_MS, () => setStep('done'));

  function changeEmail(text: string) {
    const nextFound = organizationOf(text);
    if (nextFound) {
      setShown(nextFound);
    }
    setEmail(text);
    setError(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isRedirecting) {
      return;
    }
    const problem = ssoProblemOf(email);
    setError(problem);
    if (problem === null) {
      setStep('redirecting');
    }
  }

  function startOver() {
    setEmail('');
    setStep('email');
  }

  return (
    <AuthCard>
      <StepSwap stepKey={stepKeyOf(isDone)}>
        {isDone && (
          <DoneStep
            title={`Signed in through ${shown.name}`}
            action='Try another address'
            onAction={startOver}
          >
            Your access follows your work account. When it closes, so does this
            one.
          </DoneStep>
        )}
        {!isDone && (
          <>
            <AuthHead
              mark={
                <AuthMark>
                  <Building2Icon />
                </AuthMark>
              }
              title='Single sign-on'
            >
              Your work email tells us which organization to ask.
            </AuthHead>
            <form noValidate onSubmit={submit} className='flex flex-col'>
              <EmailField
                label='Work email'
                value={email}
                error={error}
                readOnly={isRedirecting}
                onValueChange={changeEmail}
              />
              <Fold open={found !== undefined}>
                <div role='status' className='pt-3'>
                  <div className='bg-foreground/[0.03] flex items-center gap-3 rounded-lg p-3'>
                    <CompanyMark seed={shown.name} />
                    <span className='flex min-w-0 flex-1 flex-col'>
                      <span className='truncate text-[13px] font-medium'>
                        {shown.name}
                      </span>
                      <span className='text-muted-foreground truncate text-xs'>
                        Signs in with {shown.provider}
                      </span>
                    </span>
                    <SelectedMark label='Organization found' />
                  </div>
                </div>
              </Fold>
              <SubmitButton
                label={actionLabelOf(found)}
                workingLabel={`Opening ${shown.provider}`}
                isWorking={isRedirecting}
                className='mt-4'
              />
            </form>
            {isRedirecting && (
              <StepAction isQuiet onAction={() => setStep('email')}>
                Cancel
              </StepAction>
            )}
            <PreviewNote text='Domains this preview knows: fernhollow.example and tarnandash.example' />
          </>
        )}
      </StepSwap>
    </AuthCard>
  );
}
