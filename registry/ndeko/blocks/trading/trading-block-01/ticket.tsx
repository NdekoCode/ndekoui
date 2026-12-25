'use client';

import { useState, type SubmitEvent } from 'react';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments } from '@/registry/ndeko/ui/segments';
import { figureOf, moneyOf } from '@/registry/ndeko/ui/sparkline';

import { FigureRow } from './panel';

const FEE_RATE = 0.0005;

const LOWEST_FEE = 1;

const SHARES = [
  { label: '25%', share: 0.25 },
  { label: '50%', share: 0.5 },
  { label: 'Max', share: 1 },
];

type Side = 'buy' | 'sell';

type OrderKind = 'market' | 'limit' | 'stop';

export type Order = {
  symbol: string;
  side: Side;
  kind: OrderKind;
  quantity: number;
  price: number;
};

const SIDE_WORDS: Record<Side, string> = {
  buy: 'Buy',
  sell: 'Sell',
};

export const SIDE_INKS: Record<Side, string> = {
  buy: 'text-success-foreground',
  sell: 'text-destructive-ink',
};

export const KIND_WORDS: Record<OrderKind, string> = {
  market: 'Market',
  limit: 'Limit',
  stop: 'Stop',
};

const KIND_HINTS: Record<OrderKind, string> = {
  market: 'Fills now at the best price in the book.',
  limit: 'Fills at your price or a better one.',
  stop: 'Becomes a market order once the price is touched.',
};

const COST_LABELS: Record<Side, string> = {
  buy: 'Estimated cost',
  sell: 'Estimated proceeds',
};

const ROOM_LABELS: Record<Side, string> = {
  buy: 'Buying power',
  sell: 'Shares held',
};

const SIDE_SEGMENTS: { value: Side; label: string }[] = [
  { value: 'buy', label: 'Buy' },
  { value: 'sell', label: 'Sell' },
];

const KIND_SEGMENTS: { value: OrderKind; label: string }[] = [
  { value: 'market', label: 'Market' },
  { value: 'limit', label: 'Limit' },
  { value: 'stop', label: 'Stop' },
];

export function valueOf(order: Order) {
  return order.quantity * order.price;
}

function feeOfValue(value: number) {
  if (value <= 0) {
    return 0;
  }
  return Math.max(value * FEE_RATE, LOWEST_FEE);
}

function feeOf(order: Order) {
  return feeOfValue(valueOf(order));
}

export function totalOf(order: Order) {
  const value = valueOf(order);
  const fee = feeOf(order);
  if (order.side === 'buy') {
    return value + fee;
  }
  return value - fee;
}

export function orderWordsOf(order: Order) {
  const side = SIDE_WORDS[order.side];
  const quantity = figureOf(order.quantity, 0);
  return `${side} ${quantity} ${order.symbol}`;
}

export function isTouched(order: Order, last: number) {
  if (order.kind === 'market') {
    return true;
  }
  const isBuyLimit = order.kind === 'limit' && order.side === 'buy';
  const isSellStop = order.kind === 'stop' && order.side === 'sell';
  const waitsForFall = isBuyLimit || isSellStop;
  if (waitsForFall) {
    return last <= order.price;
  }
  return last >= order.price;
}

function quantityFrom(text: string) {
  const digits = text.trim().replaceAll(',', '');
  const isWhole = /^\d+$/.test(digits);
  const quantity = Number(digits);
  const isUsable = isWhole && quantity > 0;
  if (!isUsable) {
    return undefined;
  }
  return quantity;
}

function priceFrom(text: string) {
  const digits = text.trim().replaceAll(',', '');
  const isDecimal = /^[\d.]+$/.test(digits);
  const price = Number(digits);
  const isUsable = isDecimal && price > 0;
  if (!isUsable) {
    return undefined;
  }
  return price;
}

function affordableOf(cash: number, price: number) {
  if (price <= 0) {
    return 0;
  }
  let quantity = Math.max(Math.floor(cash / price), 0);
  while (quantity > 0) {
    const value = quantity * price;
    const total = value + feeOfValue(value);
    if (total <= cash) {
      break;
    }
    quantity -= 1;
  }
  return quantity;
}

function quantityProblemOf(
  quantity: number | undefined,
  side: Side,
  most: number
) {
  if (quantity === undefined) {
    return 'Enter a whole number of shares';
  }
  if (quantity <= most) {
    return undefined;
  }
  const mostText = figureOf(most, 0);
  if (side === 'buy') {
    return `Your cash covers up to ${mostText} shares`;
  }
  return `You hold ${mostText} shares`;
}

function priceProblemOf(
  price: number | undefined,
  kind: OrderKind,
  side: Side,
  last: number
) {
  if (kind === 'market') {
    return undefined;
  }
  if (price === undefined) {
    return 'Enter a price above zero';
  }
  if (kind === 'limit') {
    return undefined;
  }
  const lastText = figureOf(last, 2);
  const isBuyStopLow = side === 'buy' && price <= last;
  if (isBuyStopLow) {
    return `A buy stop sits above the last price, ${lastText}`;
  }
  const isSellStopHigh = side === 'sell' && price >= last;
  if (isSellStopHigh) {
    return `A sell stop sits below the last price, ${lastText}`;
  }
  return undefined;
}

function mostOf(side: Side, cash: number, held: number, price: number) {
  if (side === 'buy') {
    return affordableOf(cash, price);
  }
  return held;
}

function roomTextOf(side: Side, cash: number, held: number) {
  if (side === 'buy') {
    return moneyOf(cash);
  }
  return figureOf(held, 0);
}

type OrderTicketProps = {
  symbol: string;
  last: number;
  cash: number;
  held: number;
  pickedPrice?: number;
  onPlace: (order: Order) => void;
};

export function OrderTicket({
  symbol,
  last,
  cash,
  held,
  pickedPrice = last,
  onPlace,
}: OrderTicketProps) {
  const [side, setSide] = useState<Side>('buy');
  const [kind, setKind] = useState<OrderKind>('limit');
  const [quantityText, setQuantityText] = useState('10');
  const [priceText, setPriceText] = useState(() => pickedPrice.toFixed(2));
  const [wasSent, setWasSent] = useState(false);

  const hasPrice = kind !== 'market';
  const quantity = quantityFrom(quantityText);
  const typedPrice = priceFrom(priceText);
  let price = last;
  if (hasPrice) {
    price = typedPrice ?? last;
  }
  const most = mostOf(side, cash, held, price);
  const order: Order = { symbol, side, kind, quantity: quantity ?? 0, price };

  const quantityProblem = quantityProblemOf(quantity, side, most);
  const priceProblem = priceProblemOf(typedPrice, kind, side, last);
  const isReady = !quantityProblem && !priceProblem;
  const showsQuantityProblem = wasSent || quantityText !== '';
  let shownQuantityProblem: string | undefined;
  if (showsQuantityProblem) {
    shownQuantityProblem = quantityProblem;
  }

  function stepQuantity(step: number) {
    const next = Math.max((quantity ?? 0) + step, 1);
    setQuantityText(String(next));
  }

  function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setWasSent(true);
    if (isReady) {
      onPlace(order);
    }
  }

  return (
    <form noValidate onSubmit={send} className='flex flex-col gap-3 px-4 pb-4'>
      <Segments
        value={side}
        segments={SIDE_SEGMENTS}
        label='Side'
        className='w-full'
        onValueChange={setSide}
      />
      <div className='flex flex-col gap-1.5'>
        <Segments
          value={kind}
          segments={KIND_SEGMENTS}
          label='Order type'
          className='w-full'
          onValueChange={setKind}
        />
        <p className='text-muted-foreground text-xs'>{KIND_HINTS[kind]}</p>
      </div>
      <Field invalid={Boolean(shownQuantityProblem)} className='gap-0'>
        <FieldLabel className='mb-1.5'>Shares</FieldLabel>
        <div className='flex items-center gap-1.5'>
          <Button
            type='button'
            variant='outline'
            size='icon'
            aria-label='One share less'
            onClick={() => stepQuantity(-1)}
          >
            <MinusIcon />
          </Button>
          <Input
            inputMode='numeric'
            autoComplete='off'
            className='text-center tabular-nums'
            value={quantityText}
            onValueChange={setQuantityText}
          />
          <Button
            type='button'
            variant='outline'
            size='icon'
            aria-label='One share more'
            onClick={() => stepQuantity(1)}
          >
            <PlusIcon />
          </Button>
        </div>
        <ErrorPresence error={shownQuantityProblem} />
      </Field>
      <div className='grid grid-cols-3 gap-1.5'>
        {SHARES.map(({ label, share }) => {
          const part = Math.floor(most * share);
          return (
            <Button
              key={label}
              type='button'
              variant='secondary'
              size='sm'
              disabled={part === 0}
              onClick={() => setQuantityText(String(part))}
            >
              {label}
            </Button>
          );
        })}
      </div>
      <AnimatedSize>
        {hasPrice && (
          <Field invalid={Boolean(priceProblem)} className='gap-0 p-0.5'>
            <FieldLabel className='mb-1.5'>
              {`${KIND_WORDS[kind]} price`}
            </FieldLabel>
            <Input
              inputMode='decimal'
              autoComplete='off'
              className='tabular-nums'
              value={priceText}
              onValueChange={setPriceText}
            />
            <ErrorPresence error={priceProblem} />
          </Field>
        )}
      </AnimatedSize>
      <dl className='flex flex-col'>
        <FigureRow label='Fee'>{moneyOf(feeOf(order))}</FigureRow>
        <FigureRow label={COST_LABELS[side]}>
          {moneyOf(totalOf(order))}
        </FigureRow>
        <FigureRow label={ROOM_LABELS[side]}>
          {roomTextOf(side, cash, held)}
        </FigureRow>
      </dl>
      <Button type='submit' size='lg' className='w-full tabular-nums'>
        {`Place ${orderWordsOf(order)}`}
      </Button>
    </form>
  );
}
