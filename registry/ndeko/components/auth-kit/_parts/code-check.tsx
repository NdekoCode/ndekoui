'use client';

import { useState } from 'react';

import { CODE_LENGTH, CodeField } from './code-field';
import { useAfter } from './timing';

const CHECK_MS = 900;

const MISMATCH = 'That code does not match. Check it and try again';

export type CodeCheck = {
  code: string;
  error: string | null;
  isChecking: boolean;
  change: (text: string) => void;
  complete: (text: string) => void;
  submit: () => void;
  reset: () => void;
};

export function useCodeCheck(expected: string, onRight: () => void): CodeCheck {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const isChecking = checking !== null;

  useAfter(isChecking, CHECK_MS, () => {
    setChecking(null);
    if (checking === expected) {
      onRight();
      return;
    }
    setError(MISMATCH);
  });

  function change(text: string) {
    setCode(text);
    setError(null);
  }

  function submit() {
    if (isChecking) {
      return;
    }
    if (code.length !== CODE_LENGTH) {
      setError(`Enter the ${CODE_LENGTH} digits`);
      return;
    }
    setChecking(code);
  }

  function reset() {
    setCode('');
    setError(null);
    setChecking(null);
  }

  return {
    code,
    error,
    isChecking,
    change,
    complete: setChecking,
    submit,
    reset,
  };
}

type CodeCheckFieldProps = {
  check: CodeCheck;
  label: string;
  autoFocus?: boolean;
};

export function CodeCheckField({
  check,
  label,
  autoFocus = false,
}: CodeCheckFieldProps) {
  return (
    <CodeField
      label={label}
      value={check.code}
      error={check.error}
      readOnly={check.isChecking}
      autoFocus={autoFocus}
      onValueChange={check.change}
      onValueComplete={check.complete}
    />
  );
}
