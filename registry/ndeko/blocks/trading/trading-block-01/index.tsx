'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { PauseIcon, PlayIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import {
  CandleChart,
  type LineMove,
  type PriceLine,
} from '@/registry/ndeko/ui/candle-chart';
import { OrderBook } from '@/registry/ndeko/ui/order-book';
import { Segments } from '@/registry/ndeko/ui/segments';
import { figureOf, moneyOf, TrendText } from '@/registry/ndeko/ui/sparkline';

import {
  availableCashOf,
  FIRST_DESK,
  holdingOf,
  placedDeskOf,
  repricedDeskOf,
  sellableOf,
  settledDeskOf,
  touchedOrdersOf,
  withoutOrder,
  type Desk,
} from './desk';
import { HoldingList, OrderList, Watchlist } from './lists';
import { changeOf, priceOf, quoteOf, useLiveBoard, type Board } from './live';
import {
  bookOf,
  candlesOf,
  centsOf,
  chartLabelOf,
  INTERVAL_SEGMENTS,
  withLastPrice,
  type Interval,
} from './market';
import { Panel, SIMULATED } from './panel';
import { ResizeHandle, type Room } from './split';
import { isTouched, OrderTicket, orderWordsOf, type Order } from './ticket';

const CANDLES = 160;

const BOOK_DEPTH = 9;

const AVERAGES = [20];

const LEFT_ROOM: Room = { first: 248, least: 200, most: 340 };

const RIGHT_ROOM: Room = { first: 312, least: 280, most: 400 };

const BOTTOM_ROOM: Room = { first: 208, least: 140, most: 380 };

const DESK = '@container mx-auto w-full max-w-[96rem] p-3 sm:p-4';

const AREAS = 'flex flex-col gap-3 @4xl:flex-row @4xl:gap-0';

const LEFT =
  'flex max-h-72 min-w-0 flex-col @4xl:h-[38rem] @4xl:max-h-none @4xl:w-(--left) @4xl:shrink-0';

const CENTER = 'flex min-w-0 flex-1 flex-col @4xl:h-[38rem]';

const RIGHT =
  'flex min-w-0 flex-col @4xl:h-[38rem] @4xl:w-(--right) @4xl:shrink-0';

const BOTTOM = 'mt-3 flex min-w-0 flex-col @4xl:mt-0 @4xl:h-(--bottom)';

type SideView = 'ticket' | 'book';

type RecordView = 'held' | 'waiting';

const SIDE_SEGMENTS: { value: SideView; label: string }[] = [
  { value: 'ticket', label: 'Order' },
  { value: 'book', label: 'Order book' },
];

function recordSegmentsOf(desk: Desk): { value: RecordView; label: string }[] {
  return [
    { value: 'held', label: `Positions ${desk.holdings.length}` },
    { value: 'waiting', label: `Orders ${desk.orders.length}` },
  ];
}

function sizesStyleOf(left: number, right: number, bottom: number) {
  return {
    '--left': `${left}px`,
    '--right': `${right}px`,
    '--bottom': `${bottom}px`,
  } as React.CSSProperties;
}

function chartLinesOf(desk: Desk, symbol: string) {
  const lines: PriceLine[] = [];
  const holding = holdingOf(desk, symbol);
  if (holding) {
    lines.push({ id: 'cost', label: 'Your cost', price: holding.cost });
  }
  for (const { id, order } of desk.orders) {
    if (order.symbol === symbol) {
      lines.push({
        id: String(id),
        label: orderWordsOf(order),
        price: order.price,
        tone: 'brand',
        isDraggable: true,
      });
    }
  }
  return lines;
}

function ownPricesOf(desk: Desk, symbol: string) {
  const own = desk.orders.filter(({ order }) => order.symbol === symbol);
  return own.map(({ order }) => order.price);
}

function worthOf(desk: Desk, board: Board) {
  let worth = desk.cash;
  for (const { symbol, quantity } of desk.holdings) {
    worth += quantity * priceOf(board, symbol);
  }
  return worth;
}

function pauseLabelOf(isRunning: boolean) {
  if (isRunning) {
    return 'Pause the prices';
  }
  return 'Resume the prices';
}

export default function TradingBlock01() {
  const [isRunning, setIsRunning] = useState(true);
  const [desk, setDesk] = useState(FIRST_DESK);
  const [symbol, setSymbol] = useState('HLDN');
  const [candleInterval, setCandleInterval] = useState<Interval>('1h');
  const [sideView, setSideView] = useState<SideView>('ticket');
  const [recordView, setRecordView] = useState<RecordView>('held');
  const [pickedPrice, setPickedPrice] = useState<number>();
  const [left, setLeft] = useState(LEFT_ROOM.first);
  const [right, setRight] = useState(RIGHT_ROOM.first);
  const [bottom, setBottom] = useState(BOTTOM_ROOM.first);
  const board = useLiveBoard(isRunning, settle);

  const quote = quoteOf(board, symbol);
  const { listing, price } = quote;
  const book = bookOf(price, listing.seed, BOOK_DEPTH);
  const candles = candlesOf(listing, candleInterval, CANDLES);
  const cash = availableCashOf(desk);

  function settle(next: Board) {
    const touched = touchedOrdersOf(desk, next);
    if (touched.length === 0) {
      return;
    }
    setDesk(settledDeskOf(desk, touched, next));
    for (const { order } of touched) {
      toast.success(`Filled: ${orderWordsOf(order)}`);
    }
  }

  function pickSymbol(next: string) {
    setPickedPrice(undefined);
    setSymbol(next);
  }

  function pickPrice(next: number) {
    setPickedPrice(next);
    setSideView('ticket');
  }

  function place(order: Order) {
    const words = orderWordsOf(order);
    setDesk(placedDeskOf(desk, order, price));
    if (isTouched(order, price)) {
      setRecordView('held');
      toast.success(`Filled: ${words}`);
      return;
    }
    setRecordView('waiting');
    toast.success(`Waiting: ${words}`);
  }

  function moveLine(move: LineMove) {
    const id = Number(move.id);
    const nextPrice = centsOf(move.price);
    setDesk((current) => repricedDeskOf(current, id, nextPrice));
  }

  function cancel(id: number) {
    setDesk((current) => withoutOrder(current, id));
  }

  return (
    <div className={DESK} style={sizesStyleOf(left, right, bottom)}>
      <header className='flex flex-wrap items-center justify-between gap-3 pb-3'>
        <div className='flex flex-wrap items-baseline gap-x-5 gap-y-1 tabular-nums'>
          <h2 className='text-base font-semibold'>Trading desk</h2>
          <p className='text-[13px]'>
            <span className='text-muted-foreground'>Account </span>
            <span className='font-medium'>{moneyOf(worthOf(desk, board))}</span>
          </p>
          <p className='text-[13px]'>
            <span className='text-muted-foreground'>Free cash </span>
            <span className='font-medium'>{moneyOf(cash)}</span>
          </p>
        </div>
        <Button
          variant='outline'
          size='icon-sm'
          aria-label={pauseLabelOf(isRunning)}
          onClick={() => setIsRunning(!isRunning)}
        >
          {isRunning && <PauseIcon />}
          {!isRunning && <PlayIcon />}
        </Button>
      </header>
      <div className={AREAS}>
        <div className={LEFT}>
          <Panel title='Watchlist' className='min-h-0 flex-1'>
            <Watchlist board={board} symbol={symbol} onPick={pickSymbol} />
          </Panel>
        </div>
        <ResizeHandle
          label='Resize the watchlist'
          edge='left'
          room={LEFT_ROOM}
          size={left}
          onResize={setLeft}
        />
        <div className={CENTER}>
          <Panel
            title={listing.name}
            note={SIMULATED}
            className='flex-1'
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
              <span className='text-2xl leading-8 font-semibold'>
                {figureOf(price, 2)}
              </span>
              <TrendText value={changeOf(quote)} className='text-[13px]' />
            </div>
            <div className='min-w-0 px-3 pb-3'>
              <CandleChart
                key={symbol}
                candles={withLastPrice(candles, price)}
                label={chartLabelOf(symbol, candleInterval)}
                height={400}
                averages={AVERAGES}
                lines={chartLinesOf(desk, symbol)}
                onLineMove={moveLine}
              />
            </div>
          </Panel>
        </div>
        <ResizeHandle
          label='Resize the order area'
          edge='right'
          room={RIGHT_ROOM}
          size={right}
          onResize={setRight}
        />
        <div className={RIGHT}>
          <Panel title={symbol} className='min-h-0 flex-1'>
            <div className='px-4 pb-3'>
              <Segments
                value={sideView}
                segments={SIDE_SEGMENTS}
                label='Order area'
                className='w-full'
                onValueChange={setSideView}
              />
            </div>
            <div className='min-h-0 flex-1 overflow-y-auto'>
              {sideView === 'ticket' && (
                <OrderTicket
                  key={symbol}
                  symbol={symbol}
                  last={price}
                  cash={cash}
                  held={sellableOf(desk, symbol)}
                  pickedPrice={pickedPrice}
                  onPlace={place}
                />
              )}
              {sideView === 'book' && (
                <OrderBook
                  bids={book.bids}
                  asks={book.asks}
                  label={`${symbol} order book`}
                  rows={BOOK_DEPTH}
                  ownPrices={ownPricesOf(desk, symbol)}
                  onPick={pickPrice}
                />
              )}
            </div>
          </Panel>
        </div>
      </div>
      <ResizeHandle
        label='Resize the positions'
        edge='bottom'
        room={BOTTOM_ROOM}
        size={bottom}
        onResize={setBottom}
      />
      <div className={BOTTOM}>
        <Panel
          title='Your trades'
          className='min-h-0 flex-1'
          actions={
            <Segments
              value={recordView}
              segments={recordSegmentsOf(desk)}
              label='Trades shown'
              onValueChange={setRecordView}
            />
          }
        >
          <div className='min-h-0 flex-1 overflow-y-auto'>
            {recordView === 'held' && (
              <HoldingList desk={desk} board={board} onPick={pickSymbol} />
            )}
            {recordView === 'waiting' && (
              <OrderList orders={desk.orders} onCancel={cancel} />
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}
