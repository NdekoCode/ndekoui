import { countOf } from '@/registry/ndeko/lib/words';

import {
  LISTINGS,
  STARTING_CASH,
  STARTING_LOTS,
  STARTING_ORDERS,
  type Lot,
  type RestingOrder,
  type Side,
} from './data';
import {
  centsOf,
  clockOf,
  groupedOf,
  moneyOf,
  percentOf,
  priceOf,
  typedPriceOf,
} from './format';
import { frameOf } from './geometry';
import {
  askOf,
  bidOf,
  groupedCandlesOf,
  levelsOf,
  marketOf,
  stepped,
  type Market,
} from './market';

const SHOWN_CANDLES = 48;

const MOST_SHARES = 100_000;

const FIRST_SEED = 11;

export type Pane = 'markets' | 'chart' | 'book' | 'trade' | 'account';

export type Interval = '1m' | '3m' | '5m' | '15m';

const INTERVAL_MINUTES: Record<Interval, number> = {
  '1m': 1,
  '3m': 3,
  '5m': 5,
  '15m': 15,
};

export const SIDE_LABEL: Record<Side, string> = { buy: 'Buy', sell: 'Sell' };

export type OrderKind = 'market' | 'limit';

export type Fill = {
  id: number;
  time: string;
  side: Side;
  text: string;
};

export type Desk = {
  markets: Market[];
  open: number;
  interval: Interval;
  pointed: number | null;
  pane: Pane;
  isRunning: boolean;
  query: string;
  side: Side;
  kind: OrderKind;
  shares: string;
  limit: string;
  sharesError: string | null;
  limitError: string | null;
  cash: number;
  realized: number;
  lots: Lot[];
  orders: RestingOrder[];
  fills: Fill[];
  spoken: string;
  nextId: number;
};

export type DeskProps = {
  desk: Desk;
  act: (change: (desk: Desk) => Desk) => void;
};

export function firstDesk(): Desk {
  return {
    markets: LISTINGS.map((listing, index) =>
      marketOf(index + FIRST_SEED, listing.close)
    ),
    open: 0,
    interval: '5m',
    pointed: null,
    pane: 'chart',
    isRunning: true,
    query: '',
    side: 'buy',
    kind: 'market',
    shares: '25',
    limit: '',
    sharesError: null,
    limitError: null,
    cash: STARTING_CASH,
    realized: 0,
    lots: STARTING_LOTS,
    orders: STARTING_ORDERS,
    fills: [],
    spoken: '',
    nextId: 11,
  };
}

function isReached(desk: Desk, order: RestingOrder) {
  const market = desk.markets[order.listing];
  if (order.side === 'buy') {
    return askOf(market) <= order.limit;
  }
  return bidOf(market) >= order.limit;
}

export function tick(desk: Desk): Desk {
  const moved = { ...desk, markets: desk.markets.map(stepped) };
  const ready = moved.orders.filter((order) => isReached(moved, order));
  const waiting = moved.orders.filter((order) => !ready.includes(order));
  let next: Desk = { ...moved, orders: waiting };
  for (const order of ready) {
    next = fill(next, order.listing, order.side, order.shares, order.limit);
  }
  return next;
}

export function marketShownBy(desk: Desk) {
  return desk.markets[desk.open];
}

function withLimit(desk: Desk): Desk {
  const needsLimit = desk.kind === 'limit' && desk.limit === '';
  if (!needsLimit) {
    return desk;
  }
  const { price } = marketShownBy(desk);
  return { ...desk, limit: typedPriceOf(price) };
}

function withListing(desk: Desk, index: number) {
  return withLimit({
    ...desk,
    open: index,
    pointed: null,
    limit: '',
    limitError: null,
    sharesError: null,
  });
}

export function openListing(desk: Desk, index: number): Desk {
  return { ...withListing(desk, index), pane: 'chart' };
}

function changeShareOf(desk: Desk, index: number) {
  return desk.markets[index].price / LISTINGS[index].close - 1;
}

export function quoteOf(desk: Desk, index: number) {
  const share = changeShareOf(desk, index);
  return {
    index,
    ...LISTINGS[index],
    price: priceOf(desk.markets[index].price),
    change: percentOf(share),
    isUp: share >= 0,
  };
}

export type Quote = ReturnType<typeof quoteOf>;

export function watchedQuotesOf(desk: Desk) {
  const wanted = desk.query.trim().toLowerCase();
  const quotes = LISTINGS.map((_, index) => quoteOf(desk, index));
  return quotes.filter((quote) => {
    const symbol = quote.symbol.toLowerCase();
    const name = quote.name.toLowerCase();
    return symbol.includes(wanted) || name.includes(wanted);
  });
}

export function stepListing(desk: Desk, step: number) {
  const quotes = watchedQuotesOf(desk);
  if (quotes.length === 0) {
    return desk;
  }
  const last = quotes.length - 1;
  const found = quotes.findIndex((quote) => quote.index === desk.open);
  const place = Math.max(found, 0);
  const next = Math.min(Math.max(place + step, 0), last);
  return withListing(desk, quotes[next].index);
}

export function changeInterval(desk: Desk, interval: Interval): Desk {
  return { ...desk, interval, pointed: null };
}

function candlesOf(desk: Desk) {
  const minutes = INTERVAL_MINUTES[desk.interval];
  const candles = groupedCandlesOf(marketShownBy(desk), minutes);
  return candles.slice(-SHOWN_CANDLES);
}

function lotOf(desk: Desk, listing: number) {
  return desk.lots.find((lot) => lot.listing === listing);
}

export function chartOf(desk: Desk) {
  const entry = lotOf(desk, desk.open)?.average;
  return frameOf(candlesOf(desk), entry);
}

export function stepPointed(desk: Desk, step: number): Desk {
  const last = candlesOf(desk).length - 1;
  const from = desk.pointed ?? last + 1;
  const pointed = Math.min(Math.max(from + step, 0), last);
  return { ...desk, pointed };
}

export function candleReadingOf(desk: Desk) {
  const candles = candlesOf(desk);
  const last = candles.length - 1;
  const index = Math.min(desk.pointed ?? last, last);
  const candle = candles[index];
  const parts = [
    clockOf(candle.minute),
    `Open ${priceOf(candle.open)}`,
    `High ${priceOf(candle.high)}`,
    `Low ${priceOf(candle.low)}`,
    `Close ${priceOf(candle.close)}`,
    `Volume ${groupedOf(candle.volume)}`,
  ];
  return parts.join('  ');
}

export function bookOf(desk: Desk, isAsk: boolean) {
  const levels = levelsOf(marketShownBy(desk), isAsk);
  const most = levels[levels.length - 1].total;
  const rows = levels.map((level) => {
    const depth = level.total / most;
    return {
      cents: level.price,
      price: priceOf(level.price),
      size: groupedOf(level.size),
      total: groupedOf(level.total),
      transform: `scaleX(${depth.toFixed(3)})`,
    };
  });
  if (isAsk) {
    rows.reverse();
  }
  return rows;
}

export type BookRow = ReturnType<typeof bookOf>[number];

export function spreadLabelOf(desk: Desk) {
  const market = marketShownBy(desk);
  const spread = askOf(market) - bidOf(market);
  return `Spread ${priceOf(spread)}`;
}

function takerSideOf(isAsk: boolean): Side {
  if (isAsk) {
    return 'buy';
  }
  return 'sell';
}

export function takeLevel(desk: Desk, cents: number, isAsk: boolean): Desk {
  return {
    ...desk,
    kind: 'limit',
    side: takerSideOf(isAsk),
    limit: typedPriceOf(cents),
    limitError: null,
    pane: 'trade',
  };
}

export function changeKind(desk: Desk, kind: OrderKind) {
  return withLimit({ ...desk, kind, limitError: null });
}

function marketPriceOf(desk: Desk) {
  const market = marketShownBy(desk);
  if (desk.side === 'buy') {
    return askOf(market);
  }
  return bidOf(market);
}

function wantedPriceOf(desk: Desk) {
  const limit = centsOf(desk.limit);
  const hasLimit = desk.kind === 'limit' && limit !== null;
  if (hasLimit) {
    return limit;
  }
  return marketPriceOf(desk);
}

export function buyingPowerOf(desk: Desk) {
  let power = desk.cash;
  for (const order of desk.orders) {
    if (order.side === 'buy') {
      power -= order.limit * order.shares;
    }
  }
  return power;
}

function isSellOf(order: RestingOrder, listing: number) {
  return order.listing === listing && order.side === 'sell';
}

function freeSharesOf(desk: Desk, listing: number) {
  let free = lotOf(desk, listing)?.shares ?? 0;
  for (const order of desk.orders) {
    if (isSellOf(order, listing)) {
      free -= order.shares;
    }
  }
  return Math.max(free, 0);
}

function mostSharesOf(desk: Desk) {
  if (desk.side === 'sell') {
    return freeSharesOf(desk, desk.open);
  }
  const price = Math.max(wantedPriceOf(desk), 1);
  return Math.trunc(buyingPowerOf(desk) / price);
}

export function takePart(desk: Desk, percent: number): Desk {
  const part = Math.trunc((mostSharesOf(desk) * percent) / 100);
  const shares = Math.min(part, MOST_SHARES);
  return { ...desk, shares: String(shares), sharesError: null };
}

export function ticketHintOf(desk: Desk) {
  if (desk.side === 'buy') {
    return `Buying power ${moneyOf(buyingPowerOf(desk))}`;
  }
  const free = freeSharesOf(desk, desk.open);
  return `${countOf(free, 'share')} free to sell`;
}

function sharesOf(text: string) {
  const plain = text.trim();
  const isWhole = /^\d+$/.test(plain);
  const shares = Number(plain);
  const isAllowed = shares > 0 && shares <= MOST_SHARES;
  if (isWhole && isAllowed) {
    return shares;
  }
  return null;
}

export function estimateOf(desk: Desk) {
  const shares = sharesOf(desk.shares) ?? 0;
  return moneyOf(wantedPriceOf(desk) * shares);
}

export function submitLabelOf(desk: Desk) {
  return `${SIDE_LABEL[desk.side]} ${LISTINGS[desk.open].symbol}`;
}

function sharesProblemOf(desk: Desk, shares: number | null) {
  if (shares === null) {
    return 'Enter a whole number of shares';
  }
  if (desk.side === 'sell') {
    const free = freeSharesOf(desk, desk.open);
    if (shares > free) {
      return `You can sell ${free} at most`;
    }
    return null;
  }
  const cost = wantedPriceOf(desk) * shares;
  if (cost > buyingPowerOf(desk)) {
    return 'This costs more than your buying power';
  }
  return null;
}

function limitProblemOf(desk: Desk) {
  const limit = centsOf(desk.limit) ?? 0;
  const isMissing = desk.kind === 'limit' && limit === 0;
  if (isMissing) {
    return 'Enter a price such as 84.20';
  }
  return null;
}

export function submit(desk: Desk): Desk {
  const shares = sharesOf(desk.shares);
  const sharesError = sharesProblemOf(desk, shares);
  const limitError = limitProblemOf(desk);
  const checked: Desk = { ...desk, sharesError, limitError };
  const hasProblem = sharesError !== null || limitError !== null;
  if (shares === null || hasProblem) {
    return checked;
  }
  const price = wantedPriceOf(desk);
  if (desk.kind === 'limit') {
    return rest(checked, shares, price);
  }
  return fill(checked, desk.open, desk.side, shares, price);
}

function rest(desk: Desk, shares: number, limit: number): Desk {
  const { side, open } = desk;
  const order = { id: desk.nextId, listing: open, side, shares, limit };
  const { symbol } = LISTINGS[open];
  return {
    ...desk,
    orders: [...desk.orders, order],
    spoken: `${SIDE_LABEL[side]} ${shares} ${symbol} waits at ${priceOf(limit)}`,
    nextId: desk.nextId + 1,
  };
}

function fill(
  desk: Desk,
  listing: number,
  side: Side,
  shares: number,
  price: number
): Desk {
  const { symbol } = LISTINGS[listing];
  const text = `${shares} ${symbol} at ${priceOf(price)}`;
  const { candles } = desk.markets[listing];
  const time = clockOf(candles[candles.length - 1].minute);
  const entry: Fill = { id: desk.nextId, time, side, text };
  return {
    ...settled(desk, listing, side, shares, price),
    fills: [entry, ...desk.fills],
    spoken: `${SIDE_LABEL[side]} filled, ${text}`,
    nextId: desk.nextId + 1,
  };
}

function settled(
  desk: Desk,
  listing: number,
  side: Side,
  shares: number,
  price: number
): Desk {
  const amount = price * shares;
  if (side === 'buy') {
    const lots = lotsWith(desk.lots, listing, shares, price);
    return { ...desk, lots, cash: desk.cash - amount };
  }
  const paid = { ...desk, cash: desk.cash + amount };
  return withoutShares(paid, listing, shares, price);
}

function withLot(lots: Lot[], changed: Lot) {
  return lots.map((lot) => {
    if (lot.listing === changed.listing) {
      return changed;
    }
    return lot;
  });
}

function lotsWith(lots: Lot[], listing: number, added: number, price: number) {
  const lot = lots.find((candidate) => candidate.listing === listing);
  if (!lot) {
    return [...lots, { listing, shares: added, average: price }];
  }
  const shares = lot.shares + added;
  const cost = lot.average * lot.shares + price * added;
  const average = Math.trunc(cost / shares);
  return withLot(lots, { listing, shares, average });
}

function withoutShares(
  desk: Desk,
  listing: number,
  shares: number,
  price: number
): Desk {
  const lot = lotOf(desk, listing);
  if (!lot) {
    return desk;
  }
  const sold = Math.min(shares, lot.shares);
  const gain = (price - lot.average) * sold;
  const lots = withLot(desk.lots, { ...lot, shares: lot.shares - sold });
  return {
    ...desk,
    realized: desk.realized + gain,
    lots: lots.filter((candidate) => candidate.shares > 0),
  };
}

export function closeLot(desk: Desk, listing: number): Desk {
  const orders = desk.orders.filter((order) => !isSellOf(order, listing));
  const freed = { ...desk, orders };
  const lot = lotOf(desk, listing);
  if (!lot) {
    return freed;
  }
  const price = bidOf(desk.markets[listing]);
  return fill(freed, listing, 'sell', lot.shares, price);
}

export function cancelOrder(desk: Desk, id: number): Desk {
  const orders = desk.orders.filter((order) => order.id !== id);
  return { ...desk, orders, spoken: 'Order cancelled' };
}

export function gainOf(desk: Desk, lot: Lot) {
  const step = desk.markets[lot.listing].price - lot.average;
  return step * lot.shares;
}

export function valueOf(desk: Desk, lot: Lot) {
  return desk.markets[lot.listing].price * lot.shares;
}

export function equityOf(desk: Desk) {
  let equity = desk.cash;
  for (const lot of desk.lots) {
    equity += valueOf(desk, lot);
  }
  return equity;
}

export function openGainOf(desk: Desk) {
  let gain = 0;
  for (const lot of desk.lots) {
    gain += gainOf(desk, lot);
  }
  return gain;
}
