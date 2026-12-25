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

import { tokenAmountOf, tokenOf, TOKENS, usdOf } from './wallet';

const FIELD =
  'bg-foreground/[0.04] has-[input:focus-visible]:ring-ring/25 flex flex-col gap-2 rounded-lg p-3 transition-shadow duration-150 has-[input:focus-visible]:ring-[3px]';

const AMOUNT =
  'placeholder:text-muted-foreground/60 min-w-0 flex-1 bg-transparent text-2xl font-semibold tabular-nums outline-none';

const TOKEN_DECIMALS = 6;

function amountTextOf(typed: string) {
  const dotted = typed.replaceAll(',', '.');
  const text = dotted.replace(/[^\d.]/g, '');
  const [whole, ...fractions] = text.split('.');
  if (fractions.length === 0) {
    return whole;
  }
  const decimals = fractions.join('').slice(0, TOKEN_DECIMALS);
  return `${whole}.${decimals}`;
}

type TokenSelectProps = {
  symbol: string;
  label: string;
  onChange: (symbol: string) => void;
};

function TokenSelect({ symbol, label, onChange }: TokenSelectProps) {
  function change(picked: string | null) {
    if (picked) {
      onChange(picked);
    }
  }

  return (
    <Select value={symbol} onValueChange={change}>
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
  const { balance, price } = tokenOf(symbol);
  const worth = usdOf(numberOf(amount) * price);

  return (
    <div className={FIELD}>
      <span className='text-muted-foreground text-xs'>{label}</span>
      <div className='flex items-center gap-2'>
        <InputPrimitive
          inputMode='decimal'
          autoComplete='off'
          placeholder='0'
          aria-label={`${label}, amount`}
          readOnly={!onAmountChange}
          className={AMOUNT}
          value={amount}
          onValueChange={(typed) => onAmountChange?.(amountTextOf(typed))}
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
          {`Balance ${tokenAmountOf(balance, symbol)}`}
          {onAmountChange && (
            <Button
              variant='ghost'
              size='sm'
              aria-label='Use the whole balance'
              onClick={() =>
                onAmountChange(plainAmountOf(balance, TOKEN_DECIMALS))
              }
            >
              Max
            </Button>
          )}
        </span>
      </div>
    </div>
  );
}
