'use client';

import { useState } from 'react';

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  KeyIcon,
  LayersIcon,
} from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import {
  CHECK_MS,
  COMPANIES,
  companyOf,
  domainProblemOf,
  HANDOFF_MS,
  IDENTITY_NAME,
  PRODUCT_NAME,
  type Step,
} from './data';
import {
  BrandLine,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';

const TILE =
  'keycap-3d text-foreground flex size-12 shrink-0 items-center justify-center rounded-xl';

const ANNOUNCEMENTS: Record<Step, string> = {
  domain: '',
  'hand-off': 'Opening your company sign-in',
  'signed-in': 'You are signed in',
  'not-set-up': 'Single sign-on is not set up for this company',
  refused: 'Your company refused this account',
};

function KeyTile() {
  return (
    <span className={TILE}>
      <KeyIcon className='size-5' />
    </span>
  );
}

function Bridge() {
  return (
    <div aria-hidden='true' className='flex items-center justify-center gap-3'>
      <span className={TILE}>
        <LayersIcon className='size-5' />
      </span>
      <span className='bg-foreground/[0.08] relative h-1 w-20 overflow-hidden rounded-full'>
        <span className='bg-primary absolute inset-y-0 left-0 w-1/3 animate-pulse rounded-full motion-reduce:animate-none' />
        <span className='bg-primary absolute inset-y-0 right-0 w-1/3 animate-pulse rounded-full [animation-delay:600ms] motion-reduce:animate-none' />
      </span>
      <KeyTile />
    </div>
  );
}

export default function Auth13() {
  const [step, setStep] = useState<Step>('domain');
  const [hasMoved, setHasMoved] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isRemembered, setIsRemembered] = useState(true);
  const [company, setCompany] = useState(COMPANIES[0]);
  const domain = useField();
  const { focusProblem } = usePageFocus();
  const canPick = step === 'domain' && !isChecking;

  function handOff() {
    setStep('hand-off');
    setIsLeaving(true);
  }

  useDelay(isChecking, CHECK_MS, () => {
    setIsChecking(false);
    setHasMoved(true);
    const found = companyOf(domain.value);
    if (!found) {
      return;
    }
    setCompany(found);
    if (found.outcome === 'not-set-up') {
      setStep('not-set-up');
      return;
    }
    handOff();
  });

  useDelay(isLeaving, HANDOFF_MS, () => {
    setIsLeaving(false);
    if (company.outcome === 'refused') {
      setStep('refused');
      return;
    }
    setStep('signed-in');
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isChecking) {
      return;
    }
    const problem = domainProblemOf(domain.value);
    domain.setError(problem);
    if (problem) {
      focusProblem();
      return;
    }
    setIsChecking(true);
  }

  function goBack() {
    setIsLeaving(false);
    if (!isRemembered) {
      domain.change('');
    }
    setStep('domain');
  }

  return (
    <div
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col px-4 py-6 sm:px-8'
    >
      <LiveRegion message={ANNOUNCEMENTS[step]} />
      <BrandLine name={PRODUCT_NAME}>
        <LayersIcon className='size-4' />
      </BrandLine>
      <main className='flex flex-1 flex-col items-center justify-center gap-6 py-10'>
        <AuthCard>
          <StepSwap stepKey={step}>
            {step === 'domain' && (
              <>
                <AuthHead mark={<KeyTile />} title='Sign in with your company'>
                  We send you to the sign-in page your company already uses.
                </AuthHead>
                <form
                  noValidate
                  onSubmit={submit}
                  className='flex flex-col gap-4'
                >
                  <TextField
                    label='Work email or company domain'
                    autoComplete='email'
                    placeholder='company.com'
                    field={domain}
                    readOnly={isChecking}
                    takesFocus={hasMoved}
                  />
                  <label className='flex w-fit cursor-pointer items-center gap-2 text-[13px]'>
                    <Checkbox
                      checked={isRemembered}
                      onCheckedChange={setIsRemembered}
                    />
                    Remember my company
                  </label>
                  <SubmitButton
                    label='Continue'
                    workingLabel='Finding your company'
                    isWorking={isChecking}
                  />
                </form>
              </>
            )}
            {step === 'hand-off' && (
              <>
                <AuthHead
                  mark={<Bridge />}
                  title={`Taking you to ${IDENTITY_NAME}`}
                >
                  {`${company.name} checks who you are there, then sends you back.`}
                </AuthHead>
                <Button
                  variant='outline'
                  size='lg'
                  onClick={goBack}
                  className='w-full'
                >
                  Cancel
                </Button>
              </>
            )}
            {step === 'signed-in' && (
              <>
                <AuthHead
                  mark={<StatusOrb tone='success' />}
                  title={`Welcome to ${company.name}`}
                >
                  {`${IDENTITY_NAME} confirmed your account. You stay signed in until your company ends the session.`}
                </AuthHead>
                <Button
                  variant='outline'
                  size='lg'
                  onClick={goBack}
                  className='w-full'
                >
                  Sign out
                </Button>
              </>
            )}
            {step === 'not-set-up' && (
              <>
                <AuthHead
                  mark={<StatusOrb tone='info' />}
                  title={`${company.name} is not connected yet`}
                >
                  {`Ask the person who runs ${PRODUCT_NAME} at your company to turn on single sign-on. They find it under Security in the settings.`}
                </AuthHead>
                <Button
                  variant='outline'
                  size='lg'
                  onClick={goBack}
                  className='w-full'
                >
                  <ArrowLeftIcon />
                  Try another domain
                </Button>
              </>
            )}
            {step === 'refused' && (
              <>
                <AuthHead
                  mark={<StatusOrb tone='error' />}
                  title={`${company.name} said no`}
                >
                  {`Your account exists, but it has no access to ${PRODUCT_NAME}. Your IT team can add you to the right group.`}
                </AuthHead>
                <div className='flex flex-col gap-2'>
                  <Button size='lg' onClick={handOff} className='w-full'>
                    Try again
                  </Button>
                  <Button
                    variant='ghost'
                    size='lg'
                    onClick={goBack}
                    className='w-full'
                  >
                    <ArrowLeftIcon />
                    Use another domain
                  </Button>
                </div>
              </>
            )}
          </StepSwap>
        </AuthCard>
        <section className='w-full max-w-[25rem]'>
          <h2 className='text-muted-foreground px-2.5 pb-1.5 text-xs'>
            Domains to try in this preview
          </h2>
          {COMPANIES.map((sample) => (
            <button
              key={sample.domain}
              type='button'
              disabled={!canPick}
              onClick={() => domain.change(sample.domain)}
              className='hover:bg-foreground/[0.04] focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50'
            >
              <CompanyMark seed={sample.name} size='md' />
              <span className='min-w-0 flex-1'>
                <span className='block truncate text-[13px] font-medium'>
                  {sample.domain}
                </span>
                <span className='text-muted-foreground block text-xs'>
                  {sample.line}
                </span>
              </span>
              <ArrowRightIcon className='text-muted-foreground size-4' />
            </button>
          ))}
        </section>
      </main>
    </div>
  );
}
