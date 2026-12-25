'use client';

import { useState } from 'react';

import { EyeIcon, EyeOffIcon } from '@/registry/ndeko/lib/icons';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

function revealOf(isRevealed: boolean) {
  if (isRevealed) {
    return { type: 'text', label: 'Hide password', glyph: <EyeOffIcon /> };
  }
  return { type: 'password', label: 'Show password', glyph: <EyeIcon /> };
}

type PasswordFieldProps = {
  label: string;
  value: string;
  error: string | null;
  autoComplete: 'current-password' | 'new-password';
  readOnly?: boolean;
  autoFocus?: boolean;
  aside?: React.ReactNode;
  onValueChange: (value: string) => void;
  children?: React.ReactNode;
};

export function PasswordField({
  label,
  value,
  error,
  autoComplete,
  readOnly = false,
  autoFocus = false,
  aside,
  onValueChange,
  children,
}: PasswordFieldProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const reveal = revealOf(isRevealed);
  const hasError = error !== null;

  return (
    <Field invalid={hasError} className='gap-0'>
      <div className='mb-1.5 flex items-center justify-between gap-3'>
        <FieldLabel>{label}</FieldLabel>
        {aside}
      </div>
      <div className='relative'>
        <Input
          type={reveal.type}
          autoComplete={autoComplete}
          autoCapitalize='none'
          spellCheck={false}
          readOnly={readOnly}
          autoFocus={autoFocus}
          value={value}
          onValueChange={(text) => onValueChange(text)}
          className='pr-10'
        />
        <Button
          type='button'
          variant='ghost'
          size='icon-sm'
          aria-label={reveal.label}
          aria-pressed={isRevealed}
          onClick={() => setIsRevealed(!isRevealed)}
          className='text-muted-foreground absolute top-1/2 right-0.5 -translate-y-1/2'
        >
          <Swap swapKey={String(isRevealed)}>{reveal.glyph}</Swap>
        </Button>
      </div>
      <ErrorPresence error={error} />
      {children}
    </Field>
  );
}
