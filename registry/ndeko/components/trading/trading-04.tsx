'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { StepSwap } from '@/registry/ndeko/ui/auth-card';
import { Button } from '@/registry/ndeko/ui/button';
import { DrawnCheck } from '@/registry/ndeko/ui/drawn-check';
import {
  figureOf,
  moneyOf,
  percentChangeOf,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';

import { listingOf } from './_parts/market';
import { FigureRow, Panel, SIMULATED, SymbolCell } from './_parts/panel';
import {
  feeOf,
  OrderTicket,
  orderWordsOf,
  totalOf,
  type Order,
  type Side,
} from './_parts/ticket';

const LISTING = listingOf('KAIO');

type Account = {
  cash: number;
  held: number;
};

const START: Account = { cash: 4_250, held: 24 };

const TOTAL_LABELS: Record<Side, string> = {
  buy: 'Cash set aside',
  sell: 'Proceeds after the fee',
};

function isFilledNow(order: Order) {
  return order.kind === 'market';
}

function accountAfter({ cash, held }: Account, order: Order): Account {
  const next = { cash, held };
  const isFilled = isFilledNow(order);
  if (order.side === 'buy') {
    next.cash -= totalOf(order);
    if (isFilled) {
      next.held += order.quantity;
    }
    return next;
  }
  next.held -= order.quantity;
  if (isFilled) {
    next.cash += totalOf(order);
  }
  return next;
}

function resultTitleOf(order: Order) {
  if (isFilledNow(order)) {
    return 'Order filled';
  }
  return 'Order resting in the book';
}

function stepOf(placed: Order | null) {
  if (placed) {
    return 'placed';
  }
  return 'ticket';
}

type ReceiptProps = {
  order: Order;
  account: Account;
  onAgain: () => void;
};

function Receipt({ order, account, onAgain }: ReceiptProps) {
  return (
    <div className='flex flex-col items-center gap-4 px-4 pt-6 pb-4'>
      <DrawnCheck tone='success' label='Done' />
      <div className='flex flex-col gap-1 text-center'>
        <p className='text-sm font-medium'>{resultTitleOf(order)}</p>
        <p className='text-muted-foreground text-[13px] tabular-nums'>
          {`${orderWordsOf(order)} at ${figureOf(order.price, 2)}`}
        </p>
      </div>
      <dl className='w-full'>
        <FigureRow label='Fee'>{moneyOf(feeOf(order))}</FigureRow>
        <FigureRow label={TOTAL_LABELS[order.side]}>
          {moneyOf(totalOf(order))}
        </FigureRow>
        <FigureRow label='Buying power left'>{moneyOf(account.cash)}</FigureRow>
        <FigureRow label='Shares free to sell'>{account.held}</FigureRow>
      </dl>
      <Button variant='outline' size='lg' className='w-full' onClick={onAgain}>
        Write another order
      </Button>
    </div>
  );
}

export default function Trading04() {
  const [account, setAccount] = useState(START);
  const [placed, setPlaced] = useState<Order | null>(null);

  const place = (order: Order) => {
    setAccount(accountAfter(account, order));
    setPlaced(order);
  };

  const reset = () => {
    setAccount(START);
    setPlaced(null);
    toast('Demo account reset');
  };

  return (
    <Panel
      title='Order ticket'
      note={SIMULATED}
      className='max-w-sm'
      actions={
        <Button variant='ghost' size='sm' onClick={reset}>
          Reset
        </Button>
      }
    >
      <div className='flex items-center justify-between gap-3 px-4 pb-3'>
        <SymbolCell symbol={LISTING.symbol} name={LISTING.name} />
        <span className='flex flex-col items-end tabular-nums'>
          <span className='text-sm font-semibold'>
            {figureOf(LISTING.price, 2)}
          </span>
          <TrendText
            value={percentChangeOf(LISTING.previous, LISTING.price)}
            className='text-xs'
          />
        </span>
      </div>
      <StepSwap stepKey={stepOf(placed)}>
        {placed ? (
          <Receipt
            order={placed}
            account={account}
            onAgain={() => setPlaced(null)}
          />
        ) : (
          <OrderTicket
            symbol={LISTING.symbol}
            last={LISTING.price}
            cash={account.cash}
            held={account.held}
            onPlace={place}
          />
        )}
      </StepSwap>
    </Panel>
  );
}
