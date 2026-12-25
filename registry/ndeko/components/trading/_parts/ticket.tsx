'use client';

import { useState, type FormEvent } from 'react';

import { MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { AnimatedSize } from '@/registry/ndeko/ui/animated-size';
import { ErrorPresence } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { Field, FieldLabel } from '@/registry/ndeko/ui/field';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';
import { figureOf, moneyOf } from '@/registry/ndeko/ui/sparkline';

import { FigureRow } from './panel';

const FEE_RATE = 0.0005;

const LOWEST_FEE = 1;

const PRICE_TEXT = /^[\d.e+-]+$/i;

const QUANTITY_TEXT = /^\+?\d+$/;

const SHARES = [
  { label: '25%', share: 0.25 },
  { label: '50%', share: 0.5 },
  { label: 'Max', share: 1 },
];

export type Side = 'buy' | 'sell';

export type OrderKind = 'market' | 'limit' | 'stop';

export const SIDE_WORDS: Record<Side, string> = {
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

const SIDE_SEGMENTS: readonly Segment<Side>[] = [
  { value: 'buy', label: 'Buy' },
  { value: 'sell', label: 'Sell' },
];

const KIND_SEGMENTS: readonly Segment<OrderKind>[] = [
  { value: 'market', label: 'Market' },
  { value: 'limit', label: 'Limit' },
  { value: 'stop', label: 'Stop' },
];

export type Order = {
  symbol: string;
  side: Side;
  kind: OrderKind;
  quantity: number;
  price: number;
};

function valueOf(order: Order) {
  return order.quantity * order.price;
}

function feeForValue(value: number) {
  if (value <= 0) {
    return 0;
  }
  return Math.max(value * FEE_RATE, LOWEST_FEE);
}

export function feeOf(order: Order) {
  return feeForValue(valueOf(order));
}

export function totalOf(order: Order) {
  if (order.side === 'buy') {
    return valueOf(order) + feeOf(order);
  }
  return valueOf(order) - feeOf(order);
}

export function orderWordsOf(order: Order) {
  const side = SIDE_WORDS[order.side];
  const quantity = figureOf(order.quantity, 0);
  return `${side} ${quantity} ${order.symbol}`;
}

function typedOf(text: string) {
  return text.trim().replaceAll(',', '');
}

export function quantityFrom(text: string) {
  const typed = typedOf(text);
  if (!QUANTITY_TEXT.test(typed)) {
    return null;
  }
  const quantity = Number(typed);
  const isUsable = Number.isSafeInteger(quantity) && quantity > 0;
  if (!isUsable) {
    return null;
  }
  return quantity;
}

export function priceFrom(text: string) {
  const typed = typedOf(text);
  if (!PRICE_TEXT.test(typed)) {
    return null;
  }
  const price = Number(typed);
  const isUsable = Number.isFinite(price) && price > 0;
  if (!isUsable) {
    return null;
  }
  return price;
}

function affordableOf(cash: number, price: number) {
  let quantity = Math.max(Math.floor(cash / price), 0);
  while (quantity > 0) {
    const value = quantity * price;
    const total = value + feeForValue(value);
    if (total <= cash) {
      break;
    }
    quantity -= 1;
  }
  return quantity;
}

function quantityProblemOf(quantity: number | null, side: Side, most: number) {
  if (quantity === null) {
    return 'Enter a whole number of shares';
  }
  if (quantity <= most) {
    return null;
  }
  const mostText = figureOf(most, 0);
  if (side === 'buy') {
    return `Your cash covers up to ${mostText} shares`;
  }
  return `You hold ${mostText} shares`;
}

function priceProblemOf(
  price: number | null,
  kind: OrderKind,
  side: Side,
  last: number
) {
  if (kind === 'market') {
    return null;
  }
  if (price === null) {
    return 'Enter a price above zero';
  }
  if (kind === 'limit') {
    return null;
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
  return null;
}

function mostOf(side: Side, cash: number, held: number, price: number) {
  if (side === 'buy') {
    return affordableOf(cash, price);
  }
  return held;
}

function usedPriceOf(kind: OrderKind, typed: number | null, last: number) {
  if (kind === 'market') {
    return last;
  }
  return typed ?? last;
}

function steppedQuantityOf(text: string, step: number) {
  const current = quantityFrom(text) ?? 0;
  const next = Math.max(current + step, 1);
  return String(next);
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
  onPlace: (order: Order) => void;
};

export function OrderTicket({
  symbol,
  last,
  cash,
  held,
  onPlace,
}: OrderTicketProps) {
  const [side, setSide] = useState<Side>('buy');
  const [kind, setKind] = useState<OrderKind>('limit');
  const [quantityText, setQuantityText] = useState('10');
  const [priceText, setPriceText] = useState(last.toFixed(2));
  const [wasSent, setWasSent] = useState(false);

  const quantity = quantityFrom(quantityText);
  const typedPrice = priceFrom(priceText);
  const price = usedPriceOf(kind, typedPrice, last);
  const most = mostOf(side, cash, held, price);
  const order: Order = { symbol, side, kind, quantity: quantity ?? 0, price };
  const quantityProblem = quantityProblemOf(quantity, side, most);
  const priceProblem = priceProblemOf(typedPrice, kind, side, last);
  const isReady = quantityProblem === null && priceProblem === null;
  const showsQuantityProblem = wasSent || quantityText !== '';
  const hasPrice = kind !== 'market';
  let shownQuantityProblem: string | null = null;
  if (showsQuantityProblem) {
    shownQuantityProblem = quantityProblem;
  }

  const send = (event: FormEvent) => {
    event.preventDefault();
    setWasSent(true);
    if (isReady) {
      onPlace(order);
    }
  };

  const step = (change: number) => {
    setQuantityText((text) => steppedQuantityOf(text, change));
  };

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
      <Field invalid={shownQuantityProblem !== null} className='gap-0'>
        <FieldLabel className='mb-1.5'>Shares</FieldLabel>
        <div className='flex items-center gap-1.5'>
          <Button
            type='button'
            variant='outline'
            size='icon'
            aria-label='One share less'
            onClick={() => step(-1)}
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
            onClick={() => step(1)}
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
          <Field invalid={priceProblem !== null} className='gap-0 p-0.5'>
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
