import { moneyOf } from '@/registry/ndeko/ui/sparkline';

export type Token = {
  symbol: string;
  name: string;
  network: string;
  price: number;
  balance: number;
  change: number;
};

export const TOKENS: readonly Token[] = [
  {
    symbol: 'TRN',
    name: 'Tarn',
    network: 'tarnway',
    price: 48.2,
    balance: 32.5,
    change: 2.14,
  },
  {
    symbol: 'OXD',
    name: 'Oxide dollar',
    network: 'tarnway',
    price: 1,
    balance: 840,
    change: 0,
  },
  {
    symbol: 'VELD',
    name: 'Veld',
    network: 'veldra',
    price: 3.15,
    balance: 210,
    change: -1.32,
  },
  {
    symbol: 'FRNL',
    name: 'Fernleaf',
    network: 'veldra',
    price: 12.8,
    balance: 18.25,
    change: 0.87,
  },
  {
    symbol: 'QORI',
    name: 'Quori',
    network: 'quorin',
    price: 0.42,
    balance: 390,
    change: -3.05,
  },
  {
    symbol: 'LMTH',
    name: 'Lumeth',
    network: 'lumeth',
    price: 7.6,
    balance: 11.4,
    change: 1.02,
  },
  {
    symbol: 'PEBL',
    name: 'Pebble',
    network: 'quorin',
    price: 0.0061,
    balance: 420,
    change: 0.4,
  },
  {
    symbol: 'MOSA',
    name: 'Mossa',
    network: 'lumeth',
    price: 0.09,
    balance: 6,
    change: -0.2,
  },
];

export const WALLET_NAME = 'Alder wallet';

export const WALLET_ADDRESS = 'trn18mse5fps6527gwhk48kfvppmwbmgzbfuqmjusj';

export function tokenOf(symbol: string) {
  const token = TOKENS.find((candidate) => candidate.symbol === symbol);
  return token ?? TOKENS[0];
}

export function usdOf(value: number) {
  const isDust = value > 0 && value < 0.01;
  if (isDust) {
    return 'Under $0.01';
  }
  return moneyOf(value);
}

function digitsOf(value: number) {
  const size = Math.abs(value);
  if (size >= 1000) {
    return 2;
  }
  if (size >= 1) {
    return 4;
  }
  return 6;
}

function amountOf(value: number) {
  const maximumFractionDigits = digitsOf(value);
  return value.toLocaleString('en-US', { maximumFractionDigits });
}

export function tokenAmountOf(value: number, symbol: string) {
  return `${amountOf(value)} ${symbol}`;
}
