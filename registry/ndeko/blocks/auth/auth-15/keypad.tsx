'use client';

import { ArrowLeftIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import { CODE_LENGTH } from './data';

const SLOTS = Array.from({ length: CODE_LENGTH }, (_, index) => index);

const FIRST_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

const LAST_DIGIT = '0';

const DIGITS = [...FIRST_DIGITS, LAST_DIGIT];

const KEY =
  'hover:bg-foreground/[0.05] active:bg-foreground/[0.09] focus-visible:ring-ring/25 flex h-12 cursor-pointer items-center justify-center rounded-full text-lg font-medium tabular-nums outline-none transition-[background-color,scale] duration-150 select-none focus-visible:ring-[3px] active:scale-[0.95] disabled:pointer-events-none disabled:opacity-40 motion-reduce:active:scale-100';

function slotToneOf(isNext: boolean, hasError: boolean) {
  if (hasError) {
    return 'bg-destructive/10 text-destructive-ink';
  }
  if (isNext) {
    return 'bg-card hairline-ring ring-primary/60';
  }
  return 'bg-foreground/[0.05]';
}

type CodeSlotsProps = {
  code: string;
  hasError: boolean;
};

export function CodeSlots({ code, hasError }: CodeSlotsProps) {
  return (
    <>
      <div aria-hidden='true' className='flex justify-center gap-2.5'>
        {SLOTS.map((index) => (
          <span
            key={index}
            className={cn(
              'flex h-13 w-12 items-center justify-center rounded-md text-xl font-semibold tabular-nums transition-colors duration-150',
              slotToneOf(index === code.length, hasError)
            )}
          >
            {code[index]}
          </span>
        ))}
      </div>
      <p aria-live='polite' className='sr-only'>
        {`${code.length} of ${CODE_LENGTH} digits typed`}
      </p>
    </>
  );
}

type KeypadProps = {
  isLocked: boolean;
  onDigit: (digit: string) => void;
  onDelete: () => void;
};

export function Keypad({ isLocked, onDigit, onDelete }: KeypadProps) {
  function typeKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (isLocked) {
      return;
    }
    if (event.key === 'Backspace') {
      onDelete();
      return;
    }
    if (DIGITS.includes(event.key)) {
      onDigit(event.key);
    }
  }

  function digitKeyOf(digit: string) {
    return (
      <button
        key={digit}
        type='button'
        disabled={isLocked}
        onClick={() => onDigit(digit)}
        className={KEY}
      >
        {digit}
      </button>
    );
  }

  return (
    <div
      role='group'
      aria-label='Keypad'
      onKeyDown={typeKey}
      className='grid grid-cols-3 gap-1'
    >
      {FIRST_DIGITS.map(digitKeyOf)}
      <span />
      {digitKeyOf(LAST_DIGIT)}
      <button
        type='button'
        aria-label='Delete the last digit'
        disabled={isLocked}
        onClick={onDelete}
        className={KEY}
      >
        <ArrowLeftIcon className='size-5' />
      </button>
    </div>
  );
}
