'use client';

import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

type EmailFieldProps = {
  label: string;
  value: string;
  error: string | null;
  readOnly?: boolean;
  autoFocus?: boolean;
  onValueChange: (value: string) => void;
};

export function EmailField({
  label,
  value,
  error,
  readOnly = false,
  autoFocus = false,
  onValueChange,
}: EmailFieldProps) {
  const hasError = error !== null;

  return (
    <Field invalid={hasError} className='gap-0'>
      <FieldLabel className='mb-1.5'>{label}</FieldLabel>
      <Input
        type='email'
        inputMode='email'
        autoComplete='email'
        placeholder='name@company.com'
        readOnly={readOnly}
        autoFocus={autoFocus}
        value={value}
        onValueChange={(text) => onValueChange(text)}
      />
      <ErrorPresence error={error} />
    </Field>
  );
}
