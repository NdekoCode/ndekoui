'use client';

import { BrandLogo } from '@/registry/ndeko/lib/brand-logos';
import {
  ArrowLeftIcon,
  MailIcon,
  SmartphoneIcon,
} from '@/registry/ndeko/lib/icons';
import {
  AuthDivider,
  SubmitButton,
  clockOf,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { CodeField } from './code-field';
import { PREVIEW_CODE, PREVIEW_PASSWORD } from './data';
import { PreviewNote, StepTitle, TextField } from './parts';
import { PasswordField, RuleList } from './password-field';
import type { Session } from './session';

type StepProps = {
  session: Session;
};

function resendLabelOf(seconds: number) {
  if (seconds === 0) {
    return 'Send it again';
  }
  return `Send it again in ${clockOf(seconds)}`;
}

type StepFormProps = StepProps & {
  children: React.ReactNode;
};

function StepForm({ session, children }: StepFormProps) {
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    session.submit();
  }

  return (
    <form noValidate onSubmit={submit} className='flex flex-col gap-4'>
      {children}
    </form>
  );
}

type SwitchLineProps = {
  line: string;
  action: string;
  onAction: () => void;
};

function SwitchLine({ line, action, onAction }: SwitchLineProps) {
  return (
    <p className='text-muted-foreground flex flex-wrap items-center justify-center gap-x-1.5 text-[13px]'>
      {line}
      <Button
        type='button'
        variant='link'
        className='h-auto px-0'
        onClick={onAction}
      >
        {action}
      </Button>
    </p>
  );
}

function BackToSignIn({ session }: StepProps) {
  return (
    <Button
      type='button'
      variant='ghost'
      size='lg'
      className='w-full'
      onClick={() => session.goTo('sign-in')}
    >
      <ArrowLeftIcon />
      Back to sign in
    </Button>
  );
}

function ResendButton({ session }: StepProps) {
  return (
    <Button
      variant='outline'
      size='lg'
      className='w-full tabular-nums'
      disabled={session.seconds > 0}
      focusableWhenDisabled
      onClick={session.resend}
    >
      {resendLabelOf(session.seconds)}
    </Button>
  );
}

function SessionEmail({ session }: StepProps) {
  return (
    <span className='text-foreground font-medium break-all'>
      {session.email.value.trim()}
    </span>
  );
}

export function SignInStep({ session }: StepProps) {
  const { isWorking, notice } = session;

  return (
    <>
      <StepTitle title='Sign in' takesFocus={session.hasMoved}>
        Pick up where the house left off.
      </StepTitle>
      {notice && (
        <p
          role='status'
          className='bg-success/10 text-success-foreground rounded-lg px-3 py-2 text-[13px]'
        >
          {notice}
        </p>
      )}
      <StepForm session={session}>
        <TextField
          label='Email'
          type='email'
          autoComplete='username'
          placeholder='name@company.com'
          field={session.email}
          readOnly={isWorking}
        />
        <PasswordField
          field={session.password}
          readOnly={isWorking}
          aside={
            <Button
              type='button'
              variant='link'
              className='h-auto px-0 text-xs'
              onClick={() => session.goTo('forgot')}
            >
              Forgot password?
            </Button>
          }
        />
        <SubmitButton
          label='Sign in'
          workingLabel='Signing in'
          isWorking={isWorking}
        />
      </StepForm>
      <AuthDivider label='or' />
      <Button
        variant='outline'
        size='lg'
        className='w-full'
        disabled={isWorking}
        onClick={() => session.goTo('home')}
      >
        <BrandLogo brand='google' />
        Continue with Google
      </Button>
      <PreviewNote
        text='This preview accepts any email with the password'
        secret={PREVIEW_PASSWORD}
      />
      <SwitchLine
        line='New here?'
        action='Create an account'
        onAction={() => session.goTo('sign-up')}
      />
    </>
  );
}

export function SignUpStep({ session }: StepProps) {
  const { isWorking } = session;

  return (
    <>
      <StepTitle title='Create your account' takesFocus>
        One account for you. The house comes next.
      </StepTitle>
      <StepForm session={session}>
        <TextField
          label='Your name'
          autoComplete='name'
          placeholder='Oriane Veldt'
          field={session.name}
          readOnly={isWorking}
        />
        <TextField
          label='Email'
          type='email'
          autoComplete='email'
          placeholder='name@company.com'
          field={session.email}
          readOnly={isWorking}
        />
        <PasswordField
          autoComplete='new-password'
          field={session.password}
          readOnly={isWorking}
        />
        <RuleList password={session.password.value} />
        <SubmitButton
          label='Create account'
          workingLabel='Creating account'
          isWorking={isWorking}
        />
      </StepForm>
      <SwitchLine
        line='Already have an account?'
        action='Sign in'
        onAction={() => session.goTo('sign-in')}
      />
    </>
  );
}

type CodeFormProps = StepProps & {
  workingLabel: string;
};

function CodeForm({ session, workingLabel }: CodeFormProps) {
  const { isWorking } = session;

  return (
    <StepForm session={session}>
      <CodeField
        field={session.code}
        readOnly={isWorking}
        onComplete={session.submit}
      />
      <PreviewNote text='The code in this preview is' secret={PREVIEW_CODE} />
      <SubmitButton
        label='Confirm'
        workingLabel={workingLabel}
        isWorking={isWorking}
      />
    </StepForm>
  );
}

export function VerifyStep({ session }: StepProps) {
  return (
    <>
      <span aria-hidden='true' className='text-primary-ink'>
        <MailIcon className='size-7' />
      </span>
      <StepTitle title='Confirm your email'>
        We sent six digits to <SessionEmail session={session} />
      </StepTitle>
      <CodeForm session={session} workingLabel='Confirming' />
      <div className='flex flex-col gap-1'>
        <ResendButton session={session} />
        <Button
          variant='ghost'
          size='lg'
          className='w-full'
          onClick={() => session.goTo('sign-up')}
        >
          <ArrowLeftIcon />
          Change the email
        </Button>
      </div>
    </>
  );
}

export function TwoFactorStep({ session }: StepProps) {
  return (
    <>
      <span aria-hidden='true' className='text-primary-ink'>
        <SmartphoneIcon className='size-7' />
      </span>
      <StepTitle title='One more check'>
        Open your authenticator app and type the code it shows for this house.
      </StepTitle>
      <CodeForm session={session} workingLabel='Checking' />
      <BackToSignIn session={session} />
    </>
  );
}

export function ForgotStep({ session }: StepProps) {
  const { isWorking } = session;

  return (
    <>
      <StepTitle title='Reset your password' takesFocus>
        We email you a link that works once.
      </StepTitle>
      <StepForm session={session}>
        <TextField
          label='Email'
          type='email'
          autoComplete='username'
          placeholder='name@company.com'
          field={session.email}
          readOnly={isWorking}
        />
        <SubmitButton
          label='Send the link'
          workingLabel='Sending the link'
          isWorking={isWorking}
        />
      </StepForm>
      <BackToSignIn session={session} />
    </>
  );
}

export function ResetSentStep({ session }: StepProps) {
  return (
    <>
      <StatusOrb tone='info' />
      <StepTitle title='Check your email' takesFocus>
        If <SessionEmail session={session} /> has an account, the link is on its
        way.
      </StepTitle>
      <PreviewNote text='This preview sends nothing. Use the first button to follow the link.' />
      <div className='flex flex-col gap-2'>
        <Button
          size='lg'
          className='w-full'
          onClick={() => session.goTo('new-password')}
        >
          Open the link
        </Button>
        <ResendButton session={session} />
        <BackToSignIn session={session} />
      </div>
    </>
  );
}

export function NewPasswordStep({ session }: StepProps) {
  const { isWorking } = session;

  return (
    <>
      <StepTitle title='Choose a new password' takesFocus>
        Your other devices are signed out once it is saved.
      </StepTitle>
      <StepForm session={session}>
        <PasswordField
          label='New password'
          autoComplete='new-password'
          field={session.password}
          readOnly={isWorking}
        />
        <RuleList password={session.password.value} />
        <SubmitButton
          label='Save password'
          workingLabel='Saving password'
          isWorking={isWorking}
        />
      </StepForm>
      <BackToSignIn session={session} />
    </>
  );
}
