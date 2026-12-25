'use client';

import { useEffect, useState } from 'react';

import { percentChangeOf, type Trend } from '@/registry/ndeko/ui/sparkline';

import { LISTINGS, Noise, tickedPriceOf, type Listing } from './market';

const TICK_MS = 1100;

const FIRST_NOISE = Noise.fromSeed(404).state;

const RESTING =
  'bg-transparent rounded-sm transition-colors duration-700 ease-out';

const FLASHES: Record<Trend, string> = {
  up: 'bg-success/15 rounded-sm transition-colors duration-75',
  down: 'bg-destructive/15 rounded-sm transition-colors duration-75',
  flat: RESTING,
};

export type Quote = {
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
  beat: number;
  noiseState: number;
};

export function changeOf(quote: Quote) {
  return percentChangeOf(quote.listing.previous, quote.price);
}

function firstQuoteOf(listing: Listing): Quote {
  return { listing, price: listing.price };
}

const FIRST_BOARD: Board = {
  quotes: LISTINGS.map(firstQuoteOf),
  beat: 0,
  noiseState: FIRST_NOISE,
};

export function quoteOf(board: Board, symbol: string) {
  const quote = board.quotes.find(
    (candidate) => candidate.listing.symbol === symbol
  );
  return quote ?? FIRST_BOARD.quotes[0];
}

export function priceOf(board: Board, symbol: string) {
  return quoteOf(board, symbol).price;
}

export function freshTrendOf(board: Board, symbol: string) {
  if (board.lastTick?.symbol === symbol) {
    return board.lastTick.trend;
  }
  return undefined;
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
  const noise = new Noise(board.noiseState);
  const index = Math.floor(noise.share() * board.quotes.length);
  const swing = noise.swing();
  const quote = board.quotes[index];
  const price = tickedPriceOf(quote.price, swing);
  const trend = tickTrendOf(quote.price, price);
  return {
    quotes: board.quotes.with(index, { ...quote, price }),
    lastTick: { symbol: quote.listing.symbol, trend },
    beat: board.beat + 1,
    noiseState: noise.state,
  };
}

export function flashClassOf(trend: Trend | undefined) {
  if (!trend) {
    return RESTING;
  }
  return FLASHES[trend];
}

export function useLiveBoard(isRunning = true) {
  const [board, setBoard] = useState(FIRST_BOARD);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => setBoard(tickedBoardOf), TICK_MS);
    return () => clearInterval(timer);
  }, [isRunning]);

  return board;
}
