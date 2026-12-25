'use client';

import { Input as InputPrimitive } from '@base-ui/react/input';

import { numberOf, plainAmountOf } from '@/registry/ndeko/ui/amount-input';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { TokenMark } from '@/registry/ndeko/ui/token-mark';

import { TOKENS, tokenAmountOf, tokenOf, usdOf } from './wallet';

const FIELD =
  'bg-foreground/[0.04] has-[input:focus-visible]:ring-ring/25 flex flex-col gap-2 rounded-lg p-3 transition-shadow duration-150 has-[input:focus-visible]:ring-[3px]';

const AMOUNT =
  'placeholder:text-muted-foreground/60 min-w-0 flex-1 bg-transparent text-2xl font-semibold tabular-nums outline-none';

const TOKEN_DECIMALS = 6;

const TOKEN_ITEMS = TOKENS.map((token) => ({
  value: token.symbol,
  label: token.symbol,
}));

export function amountTextOf(typed: string) {
  const dotted = typed.replaceAll(',', '.');
  const text = dotted.replace(/[^\d.]/g, '');
  const dot = text.indexOf('.');
  if (dot === -1) {
    return text;
  }
  const whole = text.slice(0, dot);
  const fraction = text.slice(dot).replaceAll('.', '');
  const kept = fraction.slice(0, TOKEN_DECIMALS);
  return `${whole}.${kept}`;
}

type TokenSelectProps = {
  symbol: string;
  label: string;
  onChange: (symbol: string) => void;
};

export function TokenSelect({ symbol, label, onChange }: TokenSelectProps) {
  function change(picked: string | null) {
    if (picked) {
      onChange(picked);
    }
  }

  return (
    <Select items={TOKEN_ITEMS} value={symbol} onValueChange={change}>
      <SelectTrigger aria-label={label} className='bg-card w-auto shrink-0'>
        <TokenMark seed={symbol} size='xs' />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align='end'>
        {TOKENS.map((token) => (
          <SelectItem key={token.symbol} value={token.symbol}>
            <TokenMark seed={token.symbol} size='xs' />
            {token.symbol}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type TokenFieldProps = {
  label: string;
  symbol: string;
  amount: string;
  onTokenChange: (symbol: string) => void;
  onAmountChange?: (amount: string) => void;
};

export function TokenField({
  label,
  symbol,
  amount,
  onTokenChange,
  onAmountChange,
}: TokenFieldProps) {
  const token = tokenOf(symbol);
  const isReadOnly = onAmountChange === undefined;
  const worth = usdOf(numberOf(amount) * token.price);

  function changeAmount(typed: string) {
    onAmountChange?.(amountTextOf(typed));
  }

  function fill() {
    onAmountChange?.(plainAmountOf(token.balance, TOKEN_DECIMALS));
  }

  return (
    <div className={FIELD}>
      <span className='text-muted-foreground text-xs'>{label}</span>
      <div className='flex items-center gap-2'>
        <InputPrimitive
          inputMode='decimal'
          autoComplete='off'
          placeholder='0'
          aria-label={`${label}, amount`}
          readOnly={isReadOnly}
          className={AMOUNT}
          value={amount}
          onValueChange={changeAmount}
        />
        <TokenSelect
          symbol={symbol}
          label={`${label}, token`}
          onChange={onTokenChange}
        />
      </div>
      <div className='text-muted-foreground flex min-h-7 items-center justify-between gap-2 text-xs tabular-nums'>
        <span>{worth}</span>
        <span className='flex items-center gap-1'>
          Balance {tokenAmountOf(token.balance, token.symbol)}
          {!isReadOnly && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              aria-label='Use the whole balance'
              onClick={fill}
            >
              Max
            </Button>
          )}
        </span>
      </div>
    </div>
  );
}
