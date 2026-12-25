const HISTORY_MINUTES = 360;

const STEPS_PER_MINUTE = 6;

const SPREAD_SHARE = 0.000_35;

const BOOK_DEPTH = 8;

// NOTE: the numbers wrap at 32 bits, so the server and the browser draw the same prices.
function noiseOf(seed: number) {
  const spread = Math.imul(seed, 2_654_435_761);
  return (spread + 12_345) >>> 0;
}

function nextNoiseOf(noise: number) {
  const grown = Math.imul(noise, 1_664_525);
  return (grown + 1_013_904_223) >>> 0;
}

function shareOf(noise: number) {
  const highBits = noise >>> 8;
  return highBits / 16_777_216;
}

function swingOf(noise: number) {
  return shareOf(noise) * 2 - 1;
}

export type Candle = {
  minute: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type Level = {
  price: number;
  size: number;
  total: number;
};

export type Market = {
  price: number;
  candles: Candle[];
  anchor: number;
  noise: number;
  steps: number;
  seed: number;
};

function candleStartingAt(minute: number, price: number): Candle {
  return {
    minute,
    open: price,
    high: price,
    low: price,
    close: price,
    volume: 0,
  };
}

function merged(candle: Candle, later: Candle): Candle {
  return {
    ...candle,
    high: Math.max(candle.high, later.high),
    low: Math.min(candle.low, later.low),
    close: later.close,
    volume: candle.volume + later.volume,
  };
}

// NOTE: changes the market it is given, so only for one that nothing else holds yet.
function advance(market: Market) {
  const { price, candles } = market;
  const pushNoise = nextNoiseOf(market.noise);
  const volumeNoise = nextNoiseOf(pushNoise);
  const push = swingOf(pushNoise) * price * 0.0011;
  const pull = (market.anchor - price) * 0.004;
  const next = Math.max(Math.round(price + push + pull), 1);
  const volume = Math.floor(shareOf(volumeNoise) * 900) + 40;
  market.noise = volumeNoise;
  market.price = next;
  market.steps += 1;
  const minute = Math.floor(market.steps / STEPS_PER_MINUTE);
  const traded = { ...candleStartingAt(minute, next), volume };
  const lastIndex = candles.length - 1;
  const last = candles[lastIndex];
  if (minute > last.minute) {
    candles.push(traded);
    return;
  }
  candles[lastIndex] = merged(last, traded);
}

export function marketOf(seed: number, close: number) {
  const noise = nextNoiseOf(noiseOf(seed));
  const drift = 1 + swingOf(noise) * 0.02;
  const market: Market = {
    price: close,
    candles: [candleStartingAt(0, close)],
    anchor: close * drift,
    noise,
    steps: 0,
    seed,
  };
  const steps = HISTORY_MINUTES * STEPS_PER_MINUTE;
  for (let step = 1; step < steps; step += 1) {
    advance(market);
  }
  return market;
}

export function stepped(market: Market) {
  const next = { ...market, candles: [...market.candles] };
  advance(next);
  return next;
}

function halfSpreadOf(market: Market) {
  const wide = Math.round(market.price * SPREAD_SHARE);
  return Math.max(wide, 1);
}

export function askOf(market: Market) {
  return market.price + halfSpreadOf(market);
}

export function bidOf(market: Market) {
  return market.price - halfSpreadOf(market);
}

function levelPriceOf(market: Market, isAsk: boolean, away: number) {
  if (isAsk) {
    return askOf(market) + away;
  }
  return bidOf(market) - away;
}

function levelSeedOf(market: Market, isAsk: boolean, place: number) {
  const beat = Math.floor((market.steps + place) / 3);
  const side = Number(isAsk);
  return beat * 97 + place * 13 + side * 7 + market.seed;
}

export function levelsOf(market: Market, isAsk: boolean) {
  const gap = halfSpreadOf(market);
  const levels: Level[] = [];
  let total = 0;
  for (let place = 0; place < BOOK_DEPTH; place += 1) {
    const price = levelPriceOf(market, isAsk, place * gap);
    const seed = levelSeedOf(market, isAsk, place);
    const share = shareOf(nextNoiseOf(noiseOf(seed)));
    const depth = (place + 2) * 60;
    const size = Math.floor(share * depth) + 12;
    total += size;
    levels.push({ price, size, total });
  }
  return levels;
}

export function groupedCandlesOf(market: Market, minutes: number) {
  const groups: Candle[] = [];
  for (const candle of market.candles) {
    const minute = candle.minute - (candle.minute % minutes);
    const lastIndex = groups.length - 1;
    const last = groups[lastIndex];
    if (last?.minute === minute) {
      groups[lastIndex] = merged(last, candle);
    } else {
      groups.push({ ...candle, minute });
    }
  }
  return groups;
}
