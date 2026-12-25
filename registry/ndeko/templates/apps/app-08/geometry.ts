import { clockOf, priceOf } from './format';
import type { Candle } from './market';

const MARK_PLACES = [1, 2, 3, 4, 5];

export type Span = {
  top: string;
  height: string;
};

export type Cell = {
  index: number;
  wick: Span;
  body: Span;
  volume: string;
  isUp: boolean;
};

export type Mark = {
  label: string;
  top: string;
};

type Scale = {
  low: number;
  high: number;
};

function scaleOf(candles: Candle[]): Scale {
  const lows = candles.map((candle) => candle.low);
  const highs = candles.map((candle) => candle.high);
  const low = Math.min(...lows);
  const high = Math.max(...highs);
  const room = Math.max((high - low) * 0.06, 1);
  return { low: low - room, high: high + room };
}

function topOf(scale: Scale, price: number) {
  const share = (scale.high - price) / (scale.high - scale.low);
  return share * 100;
}

function spanOf(scale: Scale, upper: number, lower: number): Span {
  const top = topOf(scale, upper);
  const bottom = topOf(scale, lower);
  const height = Math.max(bottom - top, 0.4);
  return { top: `${top.toFixed(2)}%`, height: `${height.toFixed(2)}%` };
}

function markOf(scale: Scale, price: number): Mark {
  const top = topOf(scale, price);
  return { label: priceOf(price), top: `${top.toFixed(2)}%` };
}

function entryOf(scale: Scale, price: number | undefined) {
  if (price === undefined) {
    return null;
  }
  const isShown = price > scale.low && price < scale.high;
  if (!isShown) {
    return null;
  }
  return markOf(scale, price);
}

function timesOf(candles: Candle[]) {
  const last = candles.length - 1;
  const places = [0, Math.floor(last / 3), Math.floor((last * 2) / 3), last];
  return places.map((place) => clockOf(candles[place].minute));
}

export function frameOf(candles: Candle[], entry: number | undefined) {
  const scale = scaleOf(candles);
  const volumes = candles.map((candle) => candle.volume);
  const most = Math.max(...volumes, 1);
  const cells = candles.map((candle, index): Cell => {
    const upper = Math.max(candle.open, candle.close);
    const lower = Math.min(candle.open, candle.close);
    const volume = (candle.volume / most) * 100;
    return {
      index,
      wick: spanOf(scale, candle.high, candle.low),
      body: spanOf(scale, upper, lower),
      volume: `${volume.toFixed(1)}%`,
      isUp: candle.close >= candle.open,
    };
  });
  const step = (scale.high - scale.low) / (MARK_PLACES.length + 1);
  const marks = MARK_PLACES.map((place) => {
    const price = Math.round(scale.high - step * place);
    return markOf(scale, price);
  });
  const lastCandle = candles[candles.length - 1];
  return {
    cells,
    marks,
    times: timesOf(candles),
    last: markOf(scale, lastCandle.close),
    entry: entryOf(scale, entry),
  };
}
