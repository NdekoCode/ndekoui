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

export function dateLabelOf(daysBack: number) {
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

export function dayValuesOf(listing: Listing, count: number) {
  const noise = noiseFrom(noiseStartOf(listing.seed * 13));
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

function centsOf(price: number) {
  return Math.round(price * 100) / 100;
}

export function tickedPriceOf(price: number, swing: number) {
  const moved = price * (1 + swing * 0.0016);
  return centsOf(moved);
}
