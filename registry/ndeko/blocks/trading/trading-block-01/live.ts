'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { percentChangeOf, type Trend } from '@/registry/ndeko/ui/sparkline';

import {
  LISTINGS,
  noiseFrom,
  noiseStartOf,
  tickedPriceOf,
  type Listing,
} from './market';

const TICK_MS = 1100;

const FLASH_CLASSES: Record<Trend, string> = {
  up: 'bg-success/15 rounded-sm transition-colors duration-75',
  down: 'bg-destructive/15 rounded-sm transition-colors duration-75',
  flat: 'bg-transparent rounded-sm transition-colors duration-700 ease-out',
};

type Quote = {
  listing: Listing;
  price: number;
};

type LastTick = {
  symbol: string;
  trend: Trend;
};

export type Board = {
  quotes: readonly Quote[];
  lastTick?: LastTick;
  noiseState: number;
};

function firstBoard(): Board {
  const quotes = LISTINGS.map((listing) => ({ listing, price: listing.price }));
  return { quotes, noiseState: noiseStartOf(404) };
}

export function changeOf(quote: Quote) {
  return percentChangeOf(quote.listing.previous, quote.price);
}

export function quoteOf(board: Board, symbol: string) {
  const found = board.quotes.find((quote) => quote.listing.symbol === symbol);
  return found ?? board.quotes[0];
}

export function priceOf(board: Board, symbol: string) {
  return quoteOf(board, symbol).price;
}

export function flashClassOf(board: Board, symbol: string) {
  const { lastTick } = board;
  if (lastTick?.symbol === symbol) {
    return FLASH_CLASSES[lastTick.trend];
  }
  return FLASH_CLASSES.flat;
}

function tickTrendOf(from: number, to: number): Trend {
  if (to > from) {
    return 'up';
  }
  if (to < from) {
    return 'down';
  }
  return 'flat';
}

function tickedBoardOf(board: Board): Board {
  const noise = noiseFrom(board.noiseState);
  const place = Math.floor(noise.share() * board.quotes.length);
  const swing = noise.swing();
  const quote = board.quotes[place];
  const price = tickedPriceOf(quote.price, swing);
  const { symbol } = quote.listing;
  const trend = tickTrendOf(quote.price, price);
  const quotes = board.quotes.map((other) => {
    if (other === quote) {
      return { ...quote, price };
    }
    return other;
  });
  return {
    quotes,
    lastTick: { symbol, trend },
    noiseState: noise.current(),
  };
}

export function useLiveBoard(
  isRunning = true,
  onTick?: (board: Board) => void
) {
  const [board, setBoard] = useState(firstBoard);

  const tick = useEffectEvent(() => {
    const next = tickedBoardOf(board);
    setBoard(next);
    onTick?.(next);
  });

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => tick(), TICK_MS);
    return () => clearInterval(timer);
  }, [isRunning]);

  return board;
}
