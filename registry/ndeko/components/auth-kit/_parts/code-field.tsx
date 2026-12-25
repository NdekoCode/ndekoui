'use client';

import { Fragment } from 'react';

import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import {
  OTPField,
  OTPFieldInput,
  OTPFieldSeparator,
} from '@/registry/ndeko/ui/otp-field';

export const CODE_LENGTH = 6;

const SEPARATOR_AFTER = 2;

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

type CodeFieldProps = {
  label: string;
  value: string;
  error: string | null;
  readOnly?: boolean;
  autoFocus?: boolean;
  onValueChange: (value: string) => void;
  onValueComplete: (value: string) => void;
};

export function CodeField({
  label,
  value,
  error,
  readOnly = false,
  autoFocus = false,
  onValueChange,
  onValueComplete,
}: CodeFieldProps) {
  const hasError = error !== null;

  return (
    <Field invalid={hasError} className='gap-0'>
      <FieldLabel className='mb-1.5'>{label}</FieldLabel>
      <OTPField
        length={CODE_LENGTH}
        value={value}
        autoComplete='one-time-code'
        readOnly={readOnly}
        onValueChange={(text) => onValueChange(text)}
        onValueComplete={(text) => onValueComplete(text)}
        className='justify-between gap-1.5 sm:gap-2'
      >
        {SLOTS.map((index) => (
          <Fragment key={index}>
            <OTPFieldInput
              aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
              autoFocus={autoFocus && index === 0}
              className='size-9 sm:size-11'
            />
            {index === SEPARATOR_AFTER && <OTPFieldSeparator />}
          </Fragment>
        ))}
      </OTPField>
      <ErrorPresence error={error} />
    </Field>
  );
}
