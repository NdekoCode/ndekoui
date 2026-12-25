'use client';

import type { KeyboardEvent } from 'react';

import { ArrowLeftToLineIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

const LONGEST = 6;

const PAD = 'grid grid-cols-3 gap-1.5 rounded-lg outline-none';

const PAD_KEY =
  'bg-foreground/[0.04] hover:bg-foreground/[0.07] focus-visible:ring-ring/25 flex h-12 cursor-pointer items-center justify-center rounded-lg text-lg font-medium tabular-nums outline-none transition-[background-color,scale] duration-150 focus-visible:ring-[3px] active:scale-[0.97] motion-reduce:active:scale-100';

function withDigit(text: string, digit: string) {
  if (text === '0') {
    return digit;
  }
  if (text.length >= LONGEST) {
    return text;
  }
  return `${text}${digit}`;
}

function withoutLast(text: string) {
  const next = text.slice(0, -1);
  if (next === '') {
    return '0';
  }
  return next;
}

type KeypadProps = {
  value: string;
  onChange: (value: string) => void;
};

export function Keypad({ value, onChange }: KeypadProps) {
  function pressKey(event: KeyboardEvent<HTMLElement>) {
    const { key } = event;
    if (key === 'Backspace') {
      event.preventDefault();
      onChange(withoutLast(value));
      return;
    }
    const isDigit = /^\d$/.test(key);
    if (isDigit) {
      event.preventDefault();
      onChange(withDigit(value, key));
    }
  }

  function digitKeyOf(digit: string) {
    return (
      <button
        key={digit}
        type='button'
        className={PAD_KEY}
        onClick={() => onChange(withDigit(value, digit))}
      >
        {digit}
      </button>
    );
  }

  return (
    <div
      role='group'
      aria-label='Number of shares'
      className={PAD}
      onKeyDown={pressKey}
    >
      {DIGITS.map(digitKeyOf)}
      <button
        type='button'
        className={cn(PAD_KEY, 'text-[13px]')}
        onClick={() => onChange('0')}
      >
        Clear
      </button>
      {digitKeyOf('0')}
      <button
        type='button'
        aria-label='Delete the last digit'
        className={PAD_KEY}
        onClick={() => onChange(withoutLast(value))}
      >
        <ArrowLeftToLineIcon className='size-4' />
      </button>
    </div>
  );
}
