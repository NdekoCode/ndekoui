'use client';

import { Fragment } from 'react';

import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import {
  OTPField,
  OTPFieldInput,
  OTPFieldSeparator,
} from '@/registry/ndeko/ui/otp-field';

import type { FieldState } from './parts';

const CODE_LENGTH = 6;

const SEPARATOR_AFTER = 2;

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

export function codeProblemOf(code: string, expected: string) {
  if (code.length !== CODE_LENGTH) {
    return `Enter the ${CODE_LENGTH} digits`;
  }
  if (code !== expected) {
    return 'That code does not match. Check it and try again';
  }
  return null;
}

type CodeFieldProps = {
  field: FieldState;
  readOnly: boolean;
  onComplete: () => void;
};

export function CodeField({ field, readOnly, onComplete }: CodeFieldProps) {
  return (
    <Field invalid={field.error !== null} className='gap-0'>
      <FieldLabel className='mb-1.5'>Six-digit code</FieldLabel>
      <OTPField
        length={CODE_LENGTH}
        value={field.value}
        autoComplete='one-time-code'
        readOnly={readOnly}
        onValueChange={field.change}
        onValueComplete={onComplete}
        className='gap-1.5 sm:gap-2'
      >
        {SLOTS.map((index) => (
          <Fragment key={index}>
            <OTPFieldInput
              aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
              autoFocus={index === 0}
              className='size-9 sm:size-11'
            />
            {index === SEPARATOR_AFTER && <OTPFieldSeparator />}
          </Fragment>
        ))}
      </OTPField>
      <ErrorPresence error={field.error} />
    </Field>
  );
}
