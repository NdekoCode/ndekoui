'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { BrandLogo } from '@/registry/ndeko/lib/brand-logos';
import {
  BoxIcon,
  FingerprintIcon,
  LoaderCircleIcon,
} from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthDivider,
  AuthHead,
  AuthMark,
  ErrorPresence,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import { useAfter } from './_parts/timing';

const WORK_MS = 1100;

const LAST_USED =
  'bg-[color-mix(in_oklab,var(--primary)_12%,var(--card))] text-primary-ink absolute -top-2.5 right-2 rounded-sm px-1.5 py-0.5 text-[11px] leading-none font-medium';

const PROVIDERS = [
  { way: 'google', label: 'Google', isLastUsed: true },
  { way: 'github', label: 'GitHub', isLastUsed: false },
] as const;

const NOTICES = {
  google: 'Google would open here',
  github: 'GitHub would open here',
  passkey: 'Your device would ask for your passkey here',
  email: 'The password step would open here',
};

type Way = keyof typeof NOTICES;

function problemOf(email: string) {
  const trimmed = email.trim();
  if (trimmed === '') {
    return 'Enter your email';
  }
  const hasAt = trimmed.includes('@');
  const hasDot = trimmed.includes('.');
  const isComplete = hasAt && hasDot;
  if (!isComplete) {
    return 'Enter an email like name@company.com';
  }
  return null;
}

export default function AuthKit01() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<Way | null>(null);
  const isBusy = busy !== null;
  const isAskingPasskey = busy === 'passkey';

  useAfter(isBusy, WORK_MS, () => {
    setBusy(null);
    if (busy) {
      toast(NOTICES[busy]);
    }
  });

  function changeEmail(value: string) {
    setEmail(value);
    setError(null);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) {
      return;
    }
    const problem = problemOf(email);
    setError(problem);
    if (problem === null) {
      setBusy('email');
    }
  }

  return (
    <AuthCard
      footer={
        <>
          New to Halden?{' '}
          <Button
            type='button'
            variant='link'
            className='h-auto px-0'
            onClick={() => toast('The sign up screen would open here')}
          >
            Create an account
          </Button>
        </>
      }
    >
      <AuthHead
        mark={
          <AuthMark>
            <BoxIcon />
          </AuthMark>
        }
        title='Sign in to Halden'
      >
        Welcome back. Choose how you want to continue.
      </AuthHead>
      <div className='grid grid-cols-2 gap-2'>
        {PROVIDERS.map((provider) => (
          <Button
            key={provider.way}
            type='button'
            variant='outline'
            size='lg'
            disabled={isBusy}
            className='relative w-full'
            onClick={() => setBusy(provider.way)}
          >
            {busy === provider.way && (
              <LoaderCircleIcon className='animate-spin' />
            )}
            {busy !== provider.way && <BrandLogo brand={provider.way} />}
            {provider.label}
            {provider.isLastUsed && (
              <span className={LAST_USED}>Last used</span>
            )}
          </Button>
        ))}
      </div>
      <AuthDivider label='or with your email' />
      <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
        <Field invalid={error !== null} className='gap-0'>
          <FieldLabel className='mb-1.5'>Email</FieldLabel>
          <Input
            type='email'
            inputMode='email'
            autoComplete='username webauthn'
            placeholder='name@company.com'
            value={email}
            onValueChange={changeEmail}
          />
          <ErrorPresence error={error} />
        </Field>
        <SubmitButton
          label='Continue'
          workingLabel='Checking'
          isWorking={busy === 'email'}
          disabled={isBusy}
        />
        <Button
          type='button'
          variant='ghost'
          size='lg'
          disabled={isBusy}
          onClick={() => setBusy('passkey')}
        >
          {isAskingPasskey && <LoaderCircleIcon className='animate-spin' />}
          {!isAskingPasskey && <FingerprintIcon />}
          Use a passkey
        </Button>
      </form>
    </AuthCard>
  );
}
