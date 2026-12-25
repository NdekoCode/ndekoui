import type { Candle } from '@/registry/ndeko/ui/candle-chart';
import type { BookLevel } from '@/registry/ndeko/ui/order-book';

const YEAR_DAYS = 365;

const LAST_DAY = 351;

const MONTHS = [
  { name: 'Jan', length: 31 },
  { name: 'Feb', length: 28 },
  { name: 'Mar', length: 31 },
  { name: 'Apr', length: 30 },
  { name: 'May', length: 31 },
  { name: 'Jun', length: 30 },
  { name: 'Jul', length: 31 },
  { name: 'Aug', length: 31 },
  { name: 'Sep', length: 30 },
  { name: 'Oct', length: 31 },
  { name: 'Nov', length: 30 },
  { name: 'Dec', length: 31 },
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

export function noiseStartOf(seed: number) {
  const multiplied = Math.imul(seed, 2_654_435_761);
  return (multiplied + 12_345) >>> 0;
}

export function noiseFrom(start: number) {
  let state = start;

  function share() {
    const multiplied = Math.imul(state, 1_664_525);
    state = (multiplied + 1_013_904_223) >>> 0;
    const high = state >>> 8;
    return high / 2 ** 24;
  }

  function swing() {
    return share() * 2 - 1;
  }

  function current() {
    return state;
  }

  return { share, swing, current };
}

export type Interval = '5m' | '1h' | '1D' | '1W';

type IntervalFacts = {
  words: string;
  swing: number;
  salt: number;
  labelOf: (barsBack: number) => string;
};

const INTERVAL_FACTS: Record<Interval, IntervalFacts> = {
  '5m': {
    words: '5 minute',
    swing: 0.0022,
    salt: 1,
    labelOf: (barsBack) => timeLabelOf(barsBack, 5),
  },
  '1h': {
    words: 'hourly',
    swing: 0.006,
    salt: 2,
    labelOf: (barsBack) => timeLabelOf(barsBack, 60),
  },
  '1D': {
    words: 'daily',
    swing: 0.016,
    salt: 3,
    labelOf: (barsBack) => dateLabelOf(calendarDaysOf(barsBack)),
  },
  '1W': {
    words: 'weekly',
    swing: 0.034,
    salt: 4,
    labelOf: (barsBack) => dateLabelOf(barsBack * 7),
  },
};

export const INTERVAL_SEGMENTS: { value: Interval; label: string }[] = [
  { value: '5m', label: '5m' },
  { value: '1h', label: '1h' },
  { value: '1D', label: '1D' },
  { value: '1W', label: '1W' },
];

export function chartLabelOf(symbol: string, interval: Interval) {
  const { words } = INTERVAL_FACTS[interval];
  return `${symbol}, ${words} candles`;
}

function calendarDaysOf(tradingDays: number) {
  const weekends = Math.floor(tradingDays / 5);
  return tradingDays + weekends * 2;
}

function dateLabelOf(daysBack: number) {
  const wrapped = daysBack % YEAR_DAYS;
  let day = (LAST_DAY + YEAR_DAYS - wrapped) % YEAR_DAYS;
  for (const { name, length } of MONTHS) {
    if (day < length) {
      return `${name} ${day + 1}`;
    }
    day -= length;
  }
  return '';
}

function twoDigitsOf(value: number) {
  return String(value).padStart(2, '0');
}

function timeLabelOf(barsBack: number, minutes: number) {
  const barsPerDay = Math.ceil(SESSION_MINUTES / minutes);
  const daysBack = Math.floor(barsBack / barsPerDay);
  const bar = barsPerDay - 1 - (barsBack % barsPerDay);
  const at = SESSION_START + bar * minutes;
  const hours = twoDigitsOf(Math.floor(at / 60));
  const rest = twoDigitsOf(at % 60);
  const date = dateLabelOf(calendarDaysOf(daysBack));
  return `${date}, ${hours}:${rest}`;
}

export function candlesOf(listing: Listing, interval: Interval, count: number) {
  const { salt, swing, labelOf } = INTERVAL_FACTS[interval];
  const noise = noiseFrom(noiseStartOf(listing.seed * 7 + salt));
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
    const label = labelOf(barsBack);
    candles.push({ label, open, high, low, close, volume });
    close = open * (1 + noise.swing() * swing * 0.12);
  }
  return candles.reverse();
}

export function withLastPrice(candles: readonly Candle[], price: number) {
  const last = candles.at(-1);
  if (!last) {
    return candles;
  }
  const high = Math.max(last.high, price);
  const low = Math.min(last.low, price);
  const live = { ...last, close: price, high, low };
  return [...candles.slice(0, -1), live];
}

export function centsOf(price: number) {
  return Math.round(price * 100) / 100;
}

export function tickedPriceOf(price: number, swing: number) {
  const moved = price * (1 + swing * 0.0016);
  return centsOf(moved);
}

export function bookOf(middle: number, seed: number, depth: number) {
  const noise = noiseFrom(noiseStartOf(seed));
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
