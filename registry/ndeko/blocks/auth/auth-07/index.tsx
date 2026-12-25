'use client';

import { useState } from 'react';

import { BookOpenIcon, MailIcon } from '@/registry/ndeko/lib/icons';
import {
  AuthCard,
  AuthHead,
  AuthMark,
  StepSwap,
  SubmitButton,
  SwapLabel,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import {
  CHECK_MS,
  isSettled,
  KNOWN_EMAIL,
  MISMATCH,
  PREVIEW_PASSWORD,
  PRODUCT_NAME,
  STAGE_TEXTS,
  stageFor,
  type Stage,
} from './data';
import {
  PreviewNote,
  TextField,
  useDelay,
  useField,
  usePageFocus,
} from './parts';
import { PasswordField, RuleList } from './password-field';
import { emailProblemOf, passwordProblemOf, requiredProblemOf } from './rules';

type EmailChipProps = {
  email: string;
  isLocked: boolean;
  onChange: () => void;
};

function EmailChip({ email, isLocked, onChange }: EmailChipProps) {
  return (
    <div className='bg-foreground/[0.04] flex items-center gap-2 rounded-lg py-1 pr-1 pl-3'>
      <MailIcon className='text-muted-foreground size-4 shrink-0' />
      <span className='min-w-0 flex-1 truncate text-[13px] font-medium'>
        {email}
      </span>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        disabled={isLocked}
        aria-label='Change email'
        onClick={onChange}
      >
        Change
      </Button>
    </div>
  );
}

function StageMark({ stage }: { stage: Stage }) {
  if (isSettled(stage)) {
    return <StatusOrb tone='success' />;
  }
  return (
    <AuthMark>
      <BookOpenIcon />
    </AuthMark>
  );
}

export default function Auth07() {
  const [stage, setStage] = useState<Stage>('email');
  const [hasMoved, setHasMoved] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const email = useField();
  const name = useField();
  const password = useField();
  const { focusProblem, focusTitle } = usePageFocus();
  const text = STAGE_TEXTS[stage];
  const shownEmail = email.value.trim();

  function settle(next: Stage) {
    setStage(next);
    focusTitle();
  }

  useDelay(isChecking, CHECK_MS, () => {
    setIsChecking(false);
    setHasMoved(true);
    if (stage === 'email') {
      setStage(stageFor(email.value));
      return;
    }
    if (stage === 'new') {
      settle('created');
      return;
    }
    if (password.value === PREVIEW_PASSWORD) {
      settle('signed-in');
      return;
    }
    password.setError(MISMATCH);
    focusProblem();
  });

  function hasProblem() {
    if (stage === 'email') {
      const problem = emailProblemOf(email.value);
      email.setError(problem);
      return problem !== null;
    }
    if (stage === 'known') {
      const problem = requiredProblemOf(password.value, 'Enter your password');
      password.setError(problem);
      return problem !== null;
    }
    const nameProblem = requiredProblemOf(name.value, 'Enter your name');
    const passwordProblem = passwordProblemOf(password.value);
    name.setError(nameProblem);
    password.setError(passwordProblem);
    return nameProblem !== null || passwordProblem !== null;
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isChecking) {
      return;
    }
    if (hasProblem()) {
      focusProblem();
      return;
    }
    setIsChecking(true);
  }

  function backToEmail() {
    password.change('');
    name.setError(null);
    setStage('email');
  }

  return (
    <main
      data-auth-page='true'
      className='bg-sidebar text-foreground flex min-h-dvh w-full flex-col items-center justify-center gap-6 px-4 py-10'
    >
      <LiveRegion message={text.title} />
      <AuthCard footer={<SwapLabel text={text.footer} />}>
        <AuthHead mark={<StageMark stage={stage} />} title={text.title}>
          {text.line}
        </AuthHead>
        <form noValidate onSubmit={submit}>
          <StepSwap stepKey={stage}>
            <div className='flex flex-col gap-4'>
              {stage === 'email' && (
                <>
                  <TextField
                    label='Email'
                    type='email'
                    autoComplete='username'
                    placeholder='name@company.com'
                    field={email}
                    readOnly={isChecking}
                    takesFocus={hasMoved}
                  />
                  <SubmitButton
                    label='Continue'
                    workingLabel='Looking you up'
                    isWorking={isChecking}
                  />
                  <PreviewNote
                    text='For an account that exists, use'
                    secret={KNOWN_EMAIL}
                  />
                </>
              )}
              {stage === 'known' && (
                <>
                  <EmailChip
                    email={shownEmail}
                    isLocked={isChecking}
                    onChange={backToEmail}
                  />
                  <PasswordField
                    field={password}
                    readOnly={isChecking}
                    takesFocus
                  />
                  <SubmitButton
                    label='Sign in'
                    workingLabel='Signing in'
                    isWorking={isChecking}
                  />
                  <PreviewNote
                    text='The password in this preview is'
                    secret={PREVIEW_PASSWORD}
                  />
                </>
              )}
              {stage === 'new' && (
                <>
                  <EmailChip
                    email={shownEmail}
                    isLocked={isChecking}
                    onChange={backToEmail}
                  />
                  <TextField
                    label='Your name'
                    autoComplete='name'
                    placeholder='Oriane Veldt'
                    field={name}
                    readOnly={isChecking}
                    takesFocus
                  />
                  <PasswordField
                    label='Choose a password'
                    autoComplete='new-password'
                    field={password}
                    readOnly={isChecking}
                  />
                  <RuleList password={password.value} />
                  <SubmitButton
                    label='Create account'
                    workingLabel='Creating account'
                    isWorking={isChecking}
                  />
                </>
              )}
              {isSettled(stage) && (
                <Button
                  type='button'
                  variant='outline'
                  size='lg'
                  onClick={backToEmail}
                  className='w-full'
                >
                  Sign out
                </Button>
              )}
            </div>
          </StepSwap>
        </form>
      </AuthCard>
      <p className='text-muted-foreground text-xs'>
        {`${PRODUCT_NAME} keeps your notes on servers you choose.`}
      </p>
    </main>
  );
}
