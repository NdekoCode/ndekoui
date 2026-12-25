'use client';

import { useEffect, useEffectEvent, useState } from 'react';

import { percentChangeOf } from '@/registry/ndeko/ui/sparkline';

import {
  LISTINGS,
  noiseFrom,
  noiseStartOf,
  tickedPriceOf,
  type Listing,
} from './market';

const TICK_MS = 1100;

type Quote = {
  listing: Listing;
  price: number;
};

export type Board = {
  quotes: readonly Quote[];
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

function tickedBoardOf(board: Board): Board {
  const noise = noiseFrom(board.noiseState);
  const place = Math.floor(noise.share() * board.quotes.length);
  const swing = noise.swing();
  const quote = board.quotes[place];
  const price = tickedPriceOf(quote.price, swing);
  const quotes = board.quotes.map((other) => {
    if (other === quote) {
      return { ...quote, price };
    }
    return other;
  });
  return {
    quotes,
    noiseState: noise.current(),
  };
}

export function useLiveBoard(isRunning = true) {
  const [board, setBoard] = useState(firstBoard);

  const tick = useEffectEvent(() => {
    const next = tickedBoardOf(board);
    setBoard(next);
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
