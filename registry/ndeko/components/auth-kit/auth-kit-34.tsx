'use client';

import { useId, useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import { CheckIcon, EyeIcon, EyeOffIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import {
  AuthCard,
  AuthHead,
  ErrorPresence,
  StepSwap,
  SubmitButton,
} from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

const SAVE_MS = 1200;

const CURRENT_PASSWORD = 'harbour-lamp-42';

const MIN_LENGTH = 12;

const RULE = 'flex items-center gap-2 text-xs transition-colors duration-150';

const RULE_MARK =
  'flex size-4 shrink-0 items-center justify-center rounded-full transition-colors duration-150 [&>svg]:size-3';

type Phase = 'editing' | 'saving' | 'saved';

type Rule = {
  label: string;
  isMet: boolean;
};

function rulesOf(next: string, current: string): Rule[] {
  const hasLetter = /\p{Alphabetic}/u.test(next);
  const hasOther = /\P{Alphabetic}/u.test(next);
  return [
    { label: '12 characters or more', isMet: [...next].length >= MIN_LENGTH },
    {
      label: 'Letters with a number or a symbol',
      isMet: hasLetter && hasOther,
    },
    {
      label: 'Different from the current one',
      isMet: next !== '' && next !== current,
    },
  ];
}

function currentProblemOf(current: string) {
  if (current === '') {
    return 'Enter your current password';
  }
  if (current !== CURRENT_PASSWORD) {
    return 'This is not your current password';
  }
  return null;
}

function ruleToneOf(isMet: boolean) {
  if (isMet) {
    return 'text-foreground';
  }
  return 'text-muted-foreground';
}

function markToneOf(isMet: boolean) {
  if (isMet) {
    return 'bg-success/15 text-success-foreground';
  }
  return 'bg-foreground/[0.06] text-transparent';
}

function revealOf(isShown: boolean) {
  if (isShown) {
    return { type: 'text', label: 'Hide password' };
  }
  return { type: 'password', label: 'Show password' };
}

function savedLineOf(signsOut: boolean) {
  if (signsOut) {
    return 'Your 3 other devices are signed out. This one stays open.';
  }
  return 'Your other devices stay signed in.';
}

type PasswordInputProps = {
  value: string;
  autoComplete: string;
  onValueChange: (value: string) => void;
};

function PasswordInput({
  value,
  autoComplete,
  onValueChange,
}: PasswordInputProps) {
  const [isShown, setIsShown] = useState(false);
  const { type, label } = revealOf(isShown);

  return (
    <div className='relative'>
      <Input
        type={type}
        autoComplete={autoComplete}
        value={value}
        onValueChange={onValueChange}
        className='pe-9'
      />
      <Button
        type='button'
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground absolute inset-y-0 end-0.5 my-auto'
        aria-label={label}
        onClick={() => setIsShown(!isShown)}
      >
        {isShown && <EyeOffIcon className='size-4' />}
        {!isShown && <EyeIcon className='size-4' />}
      </Button>
    </div>
  );
}

type RuleListProps = {
  rules: Rule[];
};

function RuleList({ rules }: RuleListProps) {
  return (
    <ul className='flex flex-col gap-1.5 pt-1.5'>
      {rules.map(({ label, isMet }) => (
        <li key={label} className={cn(RULE, ruleToneOf(isMet))}>
          <span className={cn(RULE_MARK, markToneOf(isMet))}>
            <CheckIcon />
          </span>
          {label}
          {isMet && <span className='sr-only'>done</span>}
        </li>
      ))}
    </ul>
  );
}

export default function AuthKit34() {
  const [current, setCurrent] = useState('');
  const [currentError, setCurrentError] = useState<string | null>(null);
  const [next, setNext] = useState('');
  const [signsOut, setSignsOut] = useState(true);
  const [phase, setPhase] = useState<Phase>('editing');
  const { schedule } = useTimeouts();
  const checkboxId = useId();
  const rules = rulesOf(next, current);
  const isWeak = rules.some((rule) => !rule.isMet);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = currentProblemOf(current);
    setCurrentError(problem);
    const isReady = !isWeak && phase === 'editing';
    if (problem || !isReady) {
      return;
    }
    setPhase('saving');
    schedule(() => setPhase('saved'), SAVE_MS);
  }

  function changeCurrent(value: string) {
    setCurrent(value);
    setCurrentError(null);
  }

  function restart() {
    setCurrent('');
    setNext('');
    setPhase('editing');
  }

  if (phase === 'saved') {
    return (
      <AuthCard>
        <StepSwap stepKey='saved'>
          <DrawnCheck tone='success' className='self-center' />
          <div role='status' className='flex flex-col gap-1.5 text-center'>
            <h2 className='text-lg font-semibold text-balance'>
              Password changed
            </h2>
            <p className='text-muted-foreground text-[13px] text-pretty'>
              {savedLineOf(signsOut)}
            </p>
          </div>
          <Button variant='outline' size='lg' onClick={restart}>
            Change it again
          </Button>
        </StepSwap>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <StepSwap stepKey='form'>
        <AuthHead title='Change your password'>
          For this demo the current one is{' '}
          <span className='text-foreground font-medium'>
            {CURRENT_PASSWORD}
          </span>
        </AuthHead>
        <form noValidate onSubmit={submit} className='flex flex-col gap-5'>
          <Field invalid={currentError !== null} className='gap-0'>
            <FieldLabel className='mb-1.5'>Current password</FieldLabel>
            <PasswordInput
              value={current}
              autoComplete='current-password'
              onValueChange={changeCurrent}
            />
            <ErrorPresence error={currentError} />
          </Field>
          <Field className='gap-1.5'>
            <FieldLabel>New password</FieldLabel>
            <PasswordInput
              value={next}
              autoComplete='new-password'
              onValueChange={setNext}
            />
            <RuleList rules={rules} />
          </Field>
          <label
            htmlFor={checkboxId}
            className='bg-foreground/[0.03] flex cursor-pointer items-start gap-3 rounded-lg p-3 text-[13px]'
          >
            <Checkbox
              id={checkboxId}
              checked={signsOut}
              onCheckedChange={setSignsOut}
            />
            <span className='flex flex-col gap-0.5'>
              <span className='font-medium'>Sign out my 3 other devices</span>
              <span className='text-muted-foreground text-xs text-pretty'>
                Best if you think someone knows your password
              </span>
            </span>
          </label>
          <SubmitButton
            label='Change password'
            workingLabel='Changing'
            isWorking={phase === 'saving'}
            disabled={isWeak}
          />
        </form>
      </StepSwap>
    </AuthCard>
  );
}
