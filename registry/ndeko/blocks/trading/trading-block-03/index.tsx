'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { EyeIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button, buttonVariants } from '@/registry/ndeko/ui/button';
import { CandleChart, type PriceLine } from '@/registry/ndeko/ui/candle-chart';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { Segments } from '@/registry/ndeko/ui/segments';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/registry/ndeko/ui/sheet';
import {
  figureOf,
  moneyOf,
  signedMoneyOf,
  Sparkline,
  TrendText,
} from '@/registry/ndeko/ui/sparkline';

import { About, Facts } from './facts';
import {
  changeOf,
  flashClassOf,
  quoteOf,
  useLiveBoard,
  type Board,
} from './live';
import {
  candlesOf,
  chartLabelOf,
  dayValuesOf,
  INTERVAL_SEGMENTS,
  withLastPrice,
  type Interval,
} from './market';
import { FigureRow, Panel, SIMULATED, SymbolCell } from './panel';
import {
  isTouched,
  OrderTicket,
  orderWordsOf,
  totalOf,
  valueOf,
  type Order,
} from './ticket';

const CANDLES = 160;

const AVERAGES = [20];

const PAGE = '@container mx-auto w-full max-w-6xl p-4 sm:p-6';

const GRID = 'grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem]';

const RELATED_ROW =
  'focus-visible:ring-ring/25 hover:bg-foreground/[0.03] flex h-12 w-full cursor-pointer items-center gap-3 rounded-md px-2 outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const RELATED = ['KAIO', 'HLDN', 'ORTL', 'LMRA'];

type Stake = {
  symbol: string;
  quantity: number;
  cost: number;
};

type Wallet = {
  cash: number;
  stakes: readonly Stake[];
};

const FIRST_WALLET: Wallet = {
  cash: 9_240,
  stakes: [{ symbol: 'KAIO', quantity: 45, cost: 78.4 }],
};

function stakeOf(wallet: Wallet, symbol: string) {
  return wallet.stakes.find((stake) => stake.symbol === symbol);
}

function boughtStakeOf(before: Stake | undefined, order: Order): Stake {
  const { symbol, quantity, price } = order;
  if (!before) {
    return { symbol, quantity, cost: price };
  }
  const paid = before.quantity * before.cost + valueOf(order);
  const held = before.quantity + quantity;
  return { symbol, quantity: held, cost: paid / held };
}

function walletAfter(wallet: Wallet, order: Order): Wallet {
  const before = stakeOf(wallet, order.symbol);
  const others = wallet.stakes.filter((stake) => stake !== before);
  if (order.side === 'buy') {
    const cash = wallet.cash - totalOf(order);
    return { cash, stakes: [...others, boughtStakeOf(before, order)] };
  }
  const cash = wallet.cash + totalOf(order);
  const left = (before?.quantity ?? 0) - order.quantity;
  if (!before || left <= 0) {
    return { cash, stakes: others };
  }
  return { cash, stakes: [...others, { ...before, quantity: left }] };
}

function costLinesOf(stake: Stake | undefined): PriceLine[] {
  if (!stake) {
    return [];
  }
  return [{ id: 'cost', label: 'Your cost', price: stake.cost, tone: 'brand' }];
}

function watchWordsOf(isWatched: boolean) {
  if (isWatched) {
    return 'Watching';
  }
  return 'Watch';
}

type StakePanelProps = {
  stake?: Stake;
  price: number;
};

function StakePanel({ stake, price }: StakePanelProps) {
  if (!stake) {
    return (
      <Panel title='Your position'>
        <p className='text-muted-foreground px-4 pb-4 text-[13px]'>
          You hold none of these shares yet.
        </p>
      </Panel>
    );
  }
  const { quantity, cost } = stake;
  const profit = quantity * (price - cost);

  return (
    <Panel title='Your position'>
      <dl className='flex flex-col px-4 pb-4'>
        <FigureRow label='Shares'>{quantity}</FigureRow>
        <FigureRow label='Average cost'>{figureOf(cost, 2)}</FigureRow>
        <FigureRow label='Value'>{moneyOf(quantity * price)}</FigureRow>
        <FigureRow label='Profit'>
          <TrendText value={profit} text={signedMoneyOf(profit)} />
        </FigureRow>
      </dl>
    </Panel>
  );
}

type RelatedListProps = {
  symbol: string;
  board: Board;
  onPick: (symbol: string) => void;
};

function RelatedList({ symbol, board, onPick }: RelatedListProps) {
  const related = RELATED.filter((other) => other !== symbol);

  return (
    <Panel title='People also look at' note={SIMULATED}>
      <ul className='px-2 pb-2'>
        {related.map((other) => {
          const quote = quoteOf(board, other);
          return (
            <li key={other}>
              <button
                type='button'
                className={RELATED_ROW}
                onClick={() => onPick(other)}
              >
                <span className='min-w-0 flex-1'>
                  <SymbolCell symbol={other} name={quote.listing.name} />
                </span>
                <Sparkline
                  values={dayValuesOf(quote.listing, 24)}
                  label={`${other} today`}
                  className='w-14 shrink-0'
                />
                <TrendText
                  value={changeOf(quote)}
                  className='w-16 justify-end text-xs'
                />
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

export default function TradingBlock03() {
  const [symbol, setSymbol] = useState('KAIO');
  const [candleInterval, setCandleInterval] = useState<Interval>('1D');
  const [wallet, setWallet] = useState(FIRST_WALLET);
  const [watched, setWatched] = useState(['HLDN']);
  const [isTrading, setIsTrading] = useState(false);
  const board = useLiveBoard();

  const quote = quoteOf(board, symbol);
  const { listing, price } = quote;
  const stake = stakeOf(wallet, symbol);
  const isWatched = watched.includes(symbol);
  const candles = candlesOf(listing, candleInterval, CANDLES);

  function place(order: Order) {
    const words = orderWordsOf(order);
    setIsTrading(false);
    if (!isTouched(order, price)) {
      toast.success(`Waiting: ${words}`);
      return;
    }
    setWallet(walletAfter(wallet, { ...order, price }));
    toast.success(`Filled: ${words}`);
  }

  function toggleWatch() {
    if (isWatched) {
      setWatched(watched.filter((known) => known !== symbol));
      return;
    }
    setWatched([...watched, symbol]);
  }

  const ticket = (
    <OrderTicket
      key={symbol}
      symbol={symbol}
      last={price}
      cash={wallet.cash}
      held={stake?.quantity ?? 0}
      onPlace={place}
    />
  );

  return (
    <div className={PAGE}>
      <header className='flex flex-wrap items-center gap-x-4 gap-y-3 pb-5'>
        <CompanyMark seed={listing.name} size='lg' />
        <div className='min-w-0 flex-1 basis-56'>
          <h2 className='truncate text-base font-semibold'>{listing.name}</h2>
          <p className='text-muted-foreground text-[13px]'>
            {`${symbol}, ${listing.sector}`}
          </p>
        </div>
        <Button
          variant='outline'
          size='sm'
          aria-pressed={isWatched}
          onClick={toggleWatch}
        >
          <EyeIcon className='size-3.5' />
          {watchWordsOf(isWatched)}
        </Button>
        <Sheet open={isTrading} onOpenChange={setIsTrading}>
          <SheetTrigger
            className={cn(buttonVariants({ size: 'sm' }), '@4xl:hidden')}
          >
            {`Trade ${symbol}`}
          </SheetTrigger>
          <SheetContent side='bottom'>
            <SheetHeader>
              <SheetTitle>{`Trade ${listing.name}`}</SheetTitle>
            </SheetHeader>
            {ticket}
          </SheetContent>
        </Sheet>
      </header>
      <div className={GRID}>
        <div className='flex min-w-0 flex-col gap-4'>
          <Panel
            title='Price'
            note={SIMULATED}
            actions={
              <Segments
                value={candleInterval}
                segments={INTERVAL_SEGMENTS}
                label='Candle interval'
                onValueChange={setCandleInterval}
              />
            }
          >
            <div className='flex items-baseline gap-3 px-4 pb-2 tabular-nums'>
              <span
                className={cn(
                  'text-3xl leading-9 font-semibold',
                  flashClassOf(board, symbol)
                )}
              >
                {figureOf(price, 2)}
              </span>
              <TrendText value={changeOf(quote)} isChip />
            </div>
            <div className='min-w-0 px-3 pb-3'>
              <CandleChart
                key={symbol}
                candles={withLastPrice(candles, price)}
                label={chartLabelOf(symbol, candleInterval)}
                height={320}
                averages={AVERAGES}
                lines={costLinesOf(stake)}
              />
            </div>
          </Panel>
          <Facts quote={quote} />
          <About listing={listing} />
        </div>
        <div className='flex min-w-0 flex-col gap-4'>
          <Panel title='Order' note={SIMULATED} className='hidden @4xl:flex'>
            {ticket}
          </Panel>
          <StakePanel stake={stake} price={price} />
          <RelatedList symbol={symbol} board={board} onPick={setSymbol} />
        </div>
      </div>
    </div>
  );
}
