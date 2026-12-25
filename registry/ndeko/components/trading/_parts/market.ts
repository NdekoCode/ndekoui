import type { Candle } from '@/registry/ndeko/ui/candle-chart';
import type { BookLevel } from '@/registry/ndeko/ui/order-book';

const YEAR_DAYS = 365;

const LAST_DAY = 351;

const MONTHS: readonly [string, number][] = [
  ['Jan', 31],
  ['Feb', 28],
  ['Mar', 31],
  ['Apr', 30],
  ['May', 31],
  ['Jun', 30],
  ['Jul', 31],
  ['Aug', 31],
  ['Sep', 30],
  ['Oct', 31],
  ['Nov', 30],
  ['Dec', 31],
];

const SESSION_START = 570;

const SESSION_MINUTES = 390;

const BOOK_STEP = 0.02;

export type Listing = {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  previous: number;
  volume: number;
  seed: number;
};

export const LISTINGS: readonly Listing[] = [
  {
    symbol: 'HLDN',
    name: 'Halden Works',
    sector: 'Industrials',
    price: 184.32,
    previous: 181.05,
    volume: 4_820_000,
    seed: 11,
  },
  {
    symbol: 'KAIO',
    name: 'Kaio Robotics',
    sector: 'Technology',
    price: 92.48,
    previous: 88.1,
    volume: 12_640_000,
    seed: 23,
  },
  {
    symbol: 'LMRA',
    name: 'Lumera Optics',
    sector: 'Technology',
    price: 241.1,
    previous: 244.92,
    volume: 3_110_000,
    seed: 37,
  },
  {
    symbol: 'NVRA',
    name: 'Novera Grid',
    sector: 'Energy',
    price: 57.26,
    previous: 56.41,
    volume: 7_350_000,
    seed: 41,
  },
  {
    symbol: 'FRNW',
    name: 'Fernway Foods',
    sector: 'Consumer',
    price: 38.94,
    previous: 39.62,
    volume: 2_280_000,
    seed: 53,
  },
  {
    symbol: 'SLTA',
    name: 'Solenta Health',
    sector: 'Health',
    price: 129.77,
    previous: 126.3,
    volume: 5_930_000,
    seed: 67,
  },
  {
    symbol: 'ORTL',
    name: 'Orbitel Networks',
    sector: 'Technology',
    price: 73.05,
    previous: 76.88,
    volume: 9_470_000,
    seed: 71,
  },
  {
    symbol: 'QLLN',
    name: 'Quillon Paper',
    sector: 'Materials',
    price: 21.63,
    previous: 21.6,
    volume: 1_140_000,
    seed: 83,
  },
  {
    symbol: 'TDWL',
    name: 'Tidewell Shipping',
    sector: 'Industrials',
    price: 64.18,
    previous: 66.02,
    volume: 2_760_000,
    seed: 97,
  },
  {
    symbol: 'BRKN',
    name: 'Brackenridge Homes',
    sector: 'Consumer',
    price: 112.4,
    previous: 110.86,
    volume: 1_890_000,
    seed: 101,
  },
];

export function listingOf(symbol: string) {
  const listing = LISTINGS.find((candidate) => candidate.symbol === symbol);
  return listing ?? LISTINGS[0];
}

// NOTE: the state is public so a state updater can start again from it and stay pure when React runs it twice.
export class Noise {
  state: number;

  constructor(state: number) {
    this.state = state;
  }

  static fromSeed(seed: number) {
    const multiplied = Math.imul(seed, 2_654_435_761);
    return new Noise((multiplied + 12_345) >>> 0);
  }

  share() {
    const multiplied = Math.imul(this.state, 1_664_525);
    this.state = (multiplied + 1_013_904_223) >>> 0;
    const high = this.state >>> 8;
    return high / 2 ** 24;
  }

  swing() {
    return this.share() * 2 - 1;
  }
}

export type Interval = '5m' | '1h' | '1D' | '1W';

export const INTERVALS: readonly Interval[] = ['5m', '1h', '1D', '1W'];

export const INTERVAL_WORDS: Record<Interval, string> = {
  '5m': '5 minute',
  '1h': 'hourly',
  '1D': 'daily',
  '1W': 'weekly',
};

const INTERVAL_SWINGS: Record<Interval, number> = {
  '5m': 0.0022,
  '1h': 0.006,
  '1D': 0.016,
  '1W': 0.034,
};

const INTERVAL_SALTS: Record<Interval, number> = {
  '5m': 1,
  '1h': 2,
  '1D': 3,
  '1W': 4,
};

function calendarDaysOf(tradingDays: number) {
  const weekends = Math.floor(tradingDays / 5);
  return tradingDays + weekends * 2;
}

export function dateLabelOf(daysBack: number) {
  const wrapped = daysBack % YEAR_DAYS;
  let day = (LAST_DAY + YEAR_DAYS - wrapped) % YEAR_DAYS;
  for (const [month, length] of MONTHS) {
    if (day < length) {
      return `${month} ${day + 1}`;
    }
    day -= length;
  }
  return '';
}

function paddedOf(value: number) {
  return String(value).padStart(2, '0');
}

function timeLabelOf(barsBack: number, minutes: number) {
  const barsPerDay = Math.ceil(SESSION_MINUTES / minutes);
  const daysBack = Math.floor(barsBack / barsPerDay);
  const bar = barsPerDay - 1 - (barsBack % barsPerDay);
  const at = SESSION_START + bar * minutes;
  const hours = paddedOf(Math.floor(at / 60));
  const rest = paddedOf(at % 60);
  const date = dateLabelOf(calendarDaysOf(daysBack));
  return `${date}, ${hours}:${rest}`;
}

function barLabelOf(interval: Interval, barsBack: number) {
  switch (interval) {
    case '5m':
      return timeLabelOf(barsBack, 5);
    case '1h':
      return timeLabelOf(barsBack, 60);
    case '1D':
      return dateLabelOf(calendarDaysOf(barsBack));
    case '1W':
      return dateLabelOf(barsBack * 7);
  }
}

export function candlesOf(listing: Listing, interval: Interval, count: number) {
  const noise = Noise.fromSeed(listing.seed * 7 + INTERVAL_SALTS[interval]);
  const swing = INTERVAL_SWINGS[interval];
  const candles: Candle[] = [];
  let close = listing.price;
  for (let barsBack = 0; barsBack < count; barsBack += 1) {
    const pull = noise.swing() * 0.85 + 0.06;
    const open = close / (1 + pull * swing);
    const top = Math.max(open, close);
    const bottom = Math.min(open, close);
    const high = top * (1 + noise.share() * swing * 0.5);
    const low = bottom * (1 - noise.share() * swing * 0.5);
    const bustle = 0.45 + noise.share() * 0.7 + Math.abs(pull) * 0.5;
    const volume = Math.round(listing.volume * bustle);
    const label = barLabelOf(interval, barsBack);
    candles.push({ label, open, high, low, close, volume });
    close = open * (1 + noise.swing() * swing * 0.12);
  }
  return candles.reverse();
}

export function dayValuesOf(listing: Listing, count: number) {
  const noise = Noise.fromSeed(listing.seed * 13);
  const lastIndex = Math.max(count - 1, 1);
  const moved = listing.price - listing.previous;
  const values: number[] = [];
  let drift = 0;
  for (let index = 0; index < count; index += 1) {
    const progress = index / lastIndex;
    const base = listing.previous + moved * progress;
    const slack = Math.sqrt(progress * (1 - progress));
    drift = drift * 0.8 + noise.swing() * 0.01;
    values.push(base * (1 + drift * slack));
  }
  return values;
}

export function centsOf(price: number) {
  return Math.round(price * 100) / 100;
}

export function tickedPriceOf(price: number, swing: number) {
  const moved = price * (1 + swing * 0.0016);
  return centsOf(moved);
}

export type Book = {
  bids: BookLevel[];
  asks: BookLevel[];
};

export function bookOf(middle: number, seed: number, depth: number): Book {
  const noise = Noise.fromSeed(seed);
  const bids: BookLevel[] = [];
  const asks: BookLevel[] = [];
  for (let place = 0; place < depth; place += 1) {
    const distance = BOOK_STEP * (place + 0.5);
    const growth = 1 + place * 0.12;
    const bidSize = (120 + noise.share() * 900) * growth;
    const askSize = (120 + noise.share() * 900) * growth;
    bids.push({
      price: centsOf(middle - distance - 0.005),
      size: Math.round(bidSize),
    });
    asks.push({
      price: centsOf(middle + distance + 0.005),
      size: Math.round(askSize),
    });
  }
  return { bids, asks };
}
