'use client';

import { useState } from 'react';

import {
  CheckIcon,
  CircleIcon,
  EyeIcon,
  EyeOffIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

import type { FieldState } from './parts';
import { rulesOf } from './rules';

function inputTypeOf(isRevealed: boolean) {
  if (isRevealed) {
    return 'text';
  }
  return 'password';
}

function revealLabelOf(isRevealed: boolean) {
  if (isRevealed) {
    return 'Hide password';
  }
  return 'Show password';
}

function ruleToneOf(isMet: boolean) {
  if (isMet) {
    return 'text-foreground';
  }
  return 'text-muted-foreground';
}

type PasswordFieldProps = {
  label?: string;
  field: FieldState;
  autoComplete?: string;
  readOnly?: boolean;
  takesFocus?: boolean;
  aside?: React.ReactNode;
};

export function PasswordField({
  label = 'Password',
  field,
  autoComplete = 'current-password',
  readOnly,
  takesFocus,
  aside,
}: PasswordFieldProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <Field invalid={field.error !== null} className='gap-0'>
      <div className='mb-1.5 flex items-center justify-between gap-3'>
        <FieldLabel>{label}</FieldLabel>
        {aside}
      </div>
      <div className='relative'>
        <Input
          type={inputTypeOf(isRevealed)}
          autoComplete={autoComplete}
          autoCapitalize='none'
          spellCheck={false}
          readOnly={readOnly}
          autoFocus={takesFocus}
          value={field.value}
          onValueChange={field.change}
          className='pr-10'
        />
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label={revealLabelOf(isRevealed)}
          onClick={() => setIsRevealed(!isRevealed)}
          className='text-muted-foreground absolute top-1/2 right-0.5 -translate-y-1/2'
        >
          <Swap swapKey={String(isRevealed)}>
            {isRevealed && <EyeOffIcon />}
            {!isRevealed && <EyeIcon />}
          </Swap>
        </Button>
      </div>
      <ErrorPresence error={field.error} />
    </Field>
  );
}

type RuleListProps = {
  password: string;
};

export function RuleList({ password }: RuleListProps) {
  const rules = rulesOf(password);
  const metCount = rules.filter((rule) => rule.isMet).length;

  return (
    <>
      <ul className='grid gap-1.5 text-xs'>
        {rules.map((rule) => (
          <li
            key={rule.label}
            className={cn(
              'flex items-center gap-2 transition-colors duration-150',
              ruleToneOf(rule.isMet)
            )}
          >
            <Swap swapKey={String(rule.isMet)} className='size-4'>
              {rule.isMet && (
                <CheckIcon className='text-success-foreground size-3.5' />
              )}
              {!rule.isMet && <CircleIcon className='size-3.5 opacity-60' />}
            </Swap>
            {rule.label}
          </li>
        ))}
      </ul>
      <span aria-live='polite' className='sr-only'>
        {`${metCount} of ${rules.length} rules met`}
      </span>
    </>
  );
}
