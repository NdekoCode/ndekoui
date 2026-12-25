'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Field, FieldDescription, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';

const PROBLEM = '[data-auth-page] [aria-invalid="true"]';

const TITLE = '[data-auth-page] :is(h1, h2)';

type FocusRequest = {
  selector: string;
  preventScroll: boolean;
};

export function usePageFocus() {
  const [request, setRequest] = useState<FocusRequest | null>(null);

  useEffect(() => {
    if (!request) {
      return;
    }
    const target = document.querySelector<HTMLElement>(request.selector);
    target?.focus({ preventScroll: request.preventScroll });
  }, [request]);

  function focusProblem() {
    setRequest({ selector: PROBLEM, preventScroll: false });
  }

  function focusTitle() {
    setRequest({ selector: TITLE, preventScroll: true });
  }

  return { focusProblem, focusTitle };
}

export function useDelay(
  isWaiting: boolean,
  delayMs: number,
  onEnd: () => void
) {
  const end = useEffectEvent(onEnd);

  useEffect(() => {
    if (!isWaiting) {
      return;
    }
    const timer = setTimeout(() => end(), delayMs);
    return () => clearTimeout(timer);
  }, [isWaiting, delayMs]);
}

export function useField(initialValue = '') {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  function change(next: string) {
    setValue(next);
    setError(null);
  }

  return { value, error, change, setError };
}

export type FieldState = ReturnType<typeof useField>;

type BrandLineProps = {
  name: string;
  children: React.ReactNode;
};

export function BrandLine({ name, children }: BrandLineProps) {
  return (
    <div className='flex items-center gap-2.5'>
      <span
        aria-hidden='true'
        className='keycap-3d text-foreground flex size-8 shrink-0 items-center justify-center rounded-lg'
      >
        {children}
      </span>
      <span className='text-sm font-semibold'>{name}</span>
    </div>
  );
}

type StepTitleProps = {
  title: string;
  takesFocus?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function StepTitle({
  title,
  takesFocus = false,
  className,
  children,
}: StepTitleProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [focusesOnMount] = useState(takesFocus);

  useEffect(() => {
    if (focusesOnMount) {
      titleRef.current?.focus();
    }
  }, [focusesOnMount]);

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <h1
        ref={titleRef}
        tabIndex={-1}
        className='text-xl font-semibold text-balance outline-none'
      >
        {title}
      </h1>
      <div className='text-muted-foreground text-[13px] text-pretty'>
        {children}
      </div>
    </div>
  );
}

type PreviewNoteProps = {
  text: string;
  secret?: string;
};

export function PreviewNote({ text, secret }: PreviewNoteProps) {
  return (
    <p className='bg-foreground/[0.03] text-muted-foreground rounded-lg px-3 py-2 text-xs text-pretty'>
      {text}
      {secret && (
        <>
          {' '}
          <span className='text-foreground font-medium [overflow-wrap:anywhere] tabular-nums'>
            {secret}
          </span>
        </>
      )}
    </p>
  );
}

type TextFieldProps = {
  label: string;
  field: FieldState;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
  readOnly?: boolean;
  takesFocus?: boolean;
};

export function TextField({
  label,
  field,
  type = 'text',
  autoComplete = 'off',
  placeholder,
  hint,
  readOnly,
  takesFocus,
}: TextFieldProps) {
  return (
    <Field invalid={field.error !== null} className='gap-0'>
      <FieldLabel className='mb-1.5'>{label}</FieldLabel>
      <Input
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        readOnly={readOnly}
        autoFocus={takesFocus}
        value={field.value}
        onValueChange={field.change}
      />
      <ErrorPresence error={field.error} />
      {hint && <FieldDescription className='pt-1.5'>{hint}</FieldDescription>}
    </Field>
  );
}
