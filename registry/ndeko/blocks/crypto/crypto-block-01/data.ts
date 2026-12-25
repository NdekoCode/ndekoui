import { signedPercentOf } from '@/registry/ndeko/ui/sparkline';

import { TOKENS, usdOf, valueOf } from './wallet';

const PAST = [
  3197, 3252, 3183, 3310, 3361, 3295, 3382, 3344, 3418, 3457, 3431, 3521, 3505,
];

const VALUES = TOKENS.map(valueOf);

export const TOTAL_VALUE = VALUES.reduce((total, value) => total + value, 0);

export const HISTORY = [...PAST, TOTAL_VALUE];

export function changeWords() {
  const [first] = PAST;
  const amount = TOTAL_VALUE - first;
  const percent = signedPercentOf((amount / first) * 100);
  return `${percent} (${usdOf(amount)}) in two weeks`;
}

export function foundTokens(search: string) {
  const wanted = search.trim().toLowerCase();
  const found = TOKENS.filter((token) => {
    const name = token.name.toLowerCase();
    const symbol = token.symbol.toLowerCase();
    return name.includes(wanted) || symbol.includes(wanted);
  });
  return found.sort((first, second) => valueOf(second) - valueOf(first));
}
