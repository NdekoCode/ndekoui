'use client';

import { BrandLogo } from '@/registry/ndeko/lib/brand-logos';
import { ArrowLeftIcon, BriefcaseIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import {
  AuthDivider,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { PREVIEW_PASSWORD, PRODUCT_NAME } from './data';
import { BrandLine, PreviewNote, StepTitle, TextField } from './parts';
import { PasswordField } from './password-field';
import { ProductPreview } from './preview';
import { useAuthSession, type Session } from './session';

type StepProps = {
  session: Session;
};

function FormStep({ session }: StepProps) {
  const { isChecking } = session;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    session.submit();
  }

  return (
    <>
      <StepTitle title='Welcome back' takesFocus={session.hasMoved}>
        Sign in to see where your crews are today.
      </StepTitle>
      <div className='grid grid-cols-2 gap-2'>
        <Button
          variant='outline'
          size='lg'
          disabled={isChecking}
          onClick={() => session.openProvider('Google')}
        >
          <BrandLogo brand='google' />
          Google
        </Button>
        <Button
          variant='outline'
          size='lg'
          disabled={isChecking}
          onClick={() => session.openProvider('GitHub')}
        >
          <BrandLogo brand='github' />
          GitHub
        </Button>
      </div>
      <AuthDivider label='or with your password' />
      <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
        <TextField
          label='Email'
          type='email'
          autoComplete='username'
          placeholder='name@company.com'
          field={session.email}
          readOnly={isChecking}
        />
        <PasswordField
          field={session.password}
          readOnly={isChecking}
          aside={
            <Button
              type='button'
              variant='link'
              onClick={session.sendReset}
              className='h-auto px-0 text-xs'
            >
              Forgot password?
            </Button>
          }
        />
        <label className='flex w-fit cursor-pointer items-center gap-2 text-[13px]'>
          <Checkbox
            checked={session.isRemembered}
            onCheckedChange={session.setIsRemembered}
          />
          Keep me signed in on this device
        </label>
        <SubmitButton
          label='Sign in'
          workingLabel='Signing in'
          isWorking={isChecking}
        />
      </form>
      <PreviewNote
        text='This preview accepts any email with the password'
        secret={PREVIEW_PASSWORD}
      />
    </>
  );
}

function ResetSentStep({ session }: StepProps) {
  return (
    <>
      <StatusOrb tone='info' />
      <StepTitle title='Check your email' takesFocus>
        If{' '}
        <span className='text-foreground font-medium break-all'>
          {session.email.value.trim()}
        </span>{' '}
        has an account, a link to choose a new password is on its way. It works
        for 30 minutes.
      </StepTitle>
      <Button
        variant='outline'
        size='lg'
        onClick={() => session.goTo('form')}
        className='w-full'
      >
        <ArrowLeftIcon />
        Back to sign in
      </Button>
    </>
  );
}

function stayLineOf(isRemembered: boolean) {
  if (isRemembered) {
    return 'This device stays signed in for 30 days.';
  }
  return 'You will be signed out when you close the browser.';
}

function SignedInStep({ session }: StepProps) {
  const way = session.provider ?? 'your password';
  const stayLine = stayLineOf(session.isRemembered);

  return (
    <>
      <StatusOrb tone='success' />
      <StepTitle title='You are signed in' takesFocus>
        {`Signed in with ${way}. ${stayLine}`}
      </StepTitle>
      <Button
        variant='outline'
        size='lg'
        onClick={session.signOut}
        className='w-full'
      >
        Sign out
      </Button>
    </>
  );
}

export default function Auth05() {
  const session = useAuthSession();
  const { step } = session;

  return (
    <div
      data-auth-page='true'
      className='bg-background text-foreground grid min-h-dvh w-full p-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]'
    >
      <main className='flex flex-col gap-10 px-4 py-4 sm:px-8 sm:py-6'>
        <BrandLine name={PRODUCT_NAME}>
          <BriefcaseIcon className='size-4' />
        </BrandLine>
        <div className='flex flex-1 flex-col sm:items-center sm:justify-center'>
          <div className='w-full max-w-sm'>
            <AnimatedSize contentClassName='relative'>
              <StepSwap stepKey={step}>
                {step === 'form' && <FormStep session={session} />}
                {step === 'reset-sent' && <ResetSentStep session={session} />}
                {step === 'signed-in' && <SignedInStep session={session} />}
              </StepSwap>
            </AnimatedSize>
          </div>
        </div>
        <p className='text-muted-foreground text-xs'>
          New here? The person who runs your account can invite you.
        </p>
      </main>
      <ProductPreview />
    </div>
  );
}
