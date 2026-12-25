'use client';

import { Input as InputPrimitive } from '@base-ui/react/input';
import { useState } from 'react';

import { ArrowUpDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';

type AmountInputProps = {
  value: string;
  onValueChange: (value: string) => void;
  symbol: string;
  price: number;
  balance?: number;
  decimals?: number;
  label?: string;
  invalid?: boolean;
  disabled?: boolean;
  'aria-describedby'?: string;
  className?: string;
};

const LINE =
  'flex max-w-full min-w-0 items-baseline justify-center gap-1.5 leading-tight font-semibold tabular-nums transition-[font-size] duration-150 ease-(--ease-out-strong)';

const FIELD =
  'placeholder:text-muted-foreground/60 aria-invalid:text-destructive-ink max-w-full min-w-0 bg-transparent text-center outline-none disabled:opacity-50';

const UNIT = 'text-muted-foreground shrink-0 text-[0.45em] font-medium';

const FIAT_DECIMALS = 2;

const CONVERTED_DECIMALS = 6;

const LARGEST_REM = 2.75;

const SMALLEST_REM = 1.125;

const ROOMY_CHARACTERS = 7;

const ROUNDING_SLACK = 1e-6;

const MONEY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function numberOf(text: string) {
  const parsed = Number(text);
  if (Number.isNaN(parsed)) {
    return 0;
  }
  return parsed;
}

function plainAmountOf(value: number, decimals: number) {
  const scale = 10 ** decimals;
  const scaled = value * scale + ROUNDING_SLACK;
  const kept = Math.floor(scaled) / scale;
  const text = kept.toFixed(decimals);
  if (!text.includes('.')) {
    return text;
  }
  return text.replace(/\.?0+$/, '');
}

function withLeadingZero(cleaned: string) {
  if (cleaned === '') {
    return '';
  }
  const withoutZeros = cleaned.replace(/^0+/, '');
  const needsZero = withoutZeros === '' || withoutZeros.startsWith('.');
  if (needsZero) {
    return `0${withoutZeros}`;
  }
  return withoutZeros;
}

function cleanedOf(typed: string, decimals: number) {
  const dotted = typed.replaceAll(',', '.');
  const text = dotted.replace(/[^\d.]/g, '');
  const dot = text.indexOf('.');
  if (dot === -1) {
    return withLeadingZero(text);
  }
  const whole = text.slice(0, dot);
  const fraction = text.slice(dot).replaceAll('.', '');
  const kept = fraction.slice(0, decimals);
  return withLeadingZero(`${whole}.${kept}`);
}

function tokenTextOf(fiat: string, price: number, decimals: number) {
  const amount = numberOf(fiat);
  const isEmpty = amount === 0 || price <= 0;
  if (isEmpty) {
    return '';
  }
  return plainAmountOf(amount / price, decimals);
}

function fiatTextOf(token: string, price: number) {
  const amount = numberOf(token);
  if (amount === 0) {
    return '';
  }
  return plainAmountOf(amount * price, FIAT_DECIMALS);
}

function lineStyleOf(shown: string) {
  const count = Math.max(shown.length, ROOMY_CHARACTERS);
  const size = (LARGEST_REM * ROOMY_CHARACTERS) / count;
  const bounded = Math.max(size, SMALLEST_REM);
  return { fontSize: `${bounded.toFixed(3)}rem` };
}

function fieldStyleOf(shown: string) {
  const count = Math.max(shown.length, 1);
  return { width: `calc(${count}ch + 2px)` };
}

function convertedOf(
  isFiat: boolean,
  value: string,
  symbol: string,
  price: number
) {
  const amount = numberOf(value);
  if (isFiat) {
    const text = plainAmountOf(amount, CONVERTED_DECIMALS);
    return `${text} ${symbol}`;
  }
  return MONEY.format(amount * price);
}

function AmountInput({
  value,
  onValueChange,
  symbol,
  price,
  balance,
  decimals = 6,
  label = 'Amount',
  invalid = false,
  disabled = false,
  'aria-describedby': describedBy,
  className,
}: AmountInputProps) {
  const [isFiat, setIsFiat] = useState(false);
  const [draft, setDraft] = useState('');
  const converted = convertedOf(isFiat, value, symbol, price);
  const hasBalance = balance !== undefined;

  let shown = value;
  let toggleLabel = 'Enter the amount in dollars';
  if (isFiat) {
    const isDraftCurrent = tokenTextOf(draft, price, decimals) === value;
    shown = isDraftCurrent ? draft : fiatTextOf(value, price);
    toggleLabel = `Enter the amount in ${symbol}`;
  }

  const change = (typed: string) => {
    if (!isFiat) {
      onValueChange(cleanedOf(typed, decimals));
      return;
    }
    const cleaned = cleanedOf(typed, FIAT_DECIMALS);
    setDraft(cleaned);
    onValueChange(tokenTextOf(cleaned, price, decimals));
  };

  const toggle = () => {
    setDraft(fiatTextOf(value, price));
    setIsFiat(!isFiat);
  };

  const fill = () => {
    if (!hasBalance) {
      return;
    }
    onValueChange(plainAmountOf(balance, decimals));
  };

  return (
    <div
      data-slot='amount-input'
      className={cn(
        'flex w-full min-w-0 flex-col items-center gap-2',
        className
      )}
    >
      <div className={LINE} style={lineStyleOf(shown)}>
        {isFiat && (
          <span aria-hidden='true' className={UNIT}>
            $
          </span>
        )}
        <InputPrimitive
          className={FIELD}
          style={fieldStyleOf(shown)}
          inputMode='decimal'
          autoComplete='off'
          placeholder='0'
          aria-label={label}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          disabled={disabled}
          value={shown}
          onValueChange={change}
        />
        {!isFiat && (
          <span aria-hidden='true' className={UNIT}>
            {symbol}
          </span>
        )}
      </div>
      <div className='flex flex-wrap items-center justify-center gap-1.5'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          disabled={disabled}
          aria-label={toggleLabel}
          onClick={toggle}
          className='text-muted-foreground tabular-nums'
        >
          <ArrowUpDownIcon className='size-3.5' />
          {converted}
        </Button>
        {hasBalance && (
          <Button
            type='button'
            variant='secondary'
            size='sm'
            disabled={disabled}
            aria-label='Use the whole balance'
            onClick={fill}
            className='rounded-md'
          >
            Max
          </Button>
        )}
      </div>
    </div>
  );
}

export { AmountInput, numberOf, plainAmountOf, type AmountInputProps };
