import { tokenAmountOf, type Token } from './wallet';

const DEEP_POOL_USD = 250_000;

const SHALLOW_POOL_USD = 9_000;

const DEEP_TOKENS = ['TRN', 'OXD', 'VELD'];

const FEE_SHARE = 0.003;

const NOTABLE_IMPACT = 1;

const SEVERE_IMPACT = 5;

const HUB = 'OXD';

export type Slippage = '0.1' | '0.5' | '1';

export const SLIPPAGE_SEGMENTS: { value: Slippage; label: string }[] = [
  { value: '0.1', label: '0.1%' },
  { value: '0.5', label: '0.5%' },
  { value: '1', label: '1%' },
];

type ImpactLevel = 'low' | 'notable' | 'severe';

export const IMPACT_INKS: Record<ImpactLevel, string> = {
  low: 'text-foreground',
  notable: 'text-warning-foreground',
  severe: 'text-destructive-ink',
};

function poolOf(token: Token) {
  if (DEEP_TOKENS.includes(token.symbol)) {
    return DEEP_POOL_USD;
  }
  return SHALLOW_POOL_USD;
}

function routeOf(from: Token, to: Token) {
  const isDirect = from.symbol === HUB || to.symbol === HUB;
  if (isDirect) {
    return [from.symbol, to.symbol];
  }
  return [from.symbol, HUB, to.symbol];
}

export function quoteOf(
  from: Token,
  to: Token,
  amount: number,
  slippage: number
) {
  const worth = amount * from.price;
  const pool = Math.min(poolOf(from), poolOf(to));
  const impactShare = worth / (pool + worth);
  const feeUsd = worth * FEE_SHARE;
  const left = (worth - feeUsd) * (1 - impactShare);
  const received = left / to.price;
  return {
    received,
    least: received * (1 - slippage / 100),
    rate: from.price / to.price,
    impact: impactShare * 100,
    feeUsd,
    route: routeOf(from, to),
  };
}

export function impactLevelOf(impact: number): ImpactLevel {
  if (impact >= SEVERE_IMPACT) {
    return 'severe';
  }
  if (impact >= NOTABLE_IMPACT) {
    return 'notable';
  }
  return 'low';
}

export function rateWordsOf(from: Token, to: Token, rate: number) {
  const amount = tokenAmountOf(rate, to.symbol);
  return `1 ${from.symbol} = ${amount}`;
}

export function swapProblemOf(from: Token, amount: number) {
  if (amount <= 0) {
    return 'Enter an amount';
  }
  if (amount > from.balance) {
    return `Not enough ${from.symbol}`;
  }
  return undefined;
}
