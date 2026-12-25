export type Network = {
  id: string;
  name: string;
  prefix: string;
  native: string;
  feeUsd: number;
  minutes: number;
};

export type Token = {
  symbol: string;
  name: string;
  network: string;
  price: number;
  balance: number;
  change: number;
};

export const NETWORKS: readonly Network[] = [
  {
    id: 'tarnway',
    name: 'Tarnway',
    prefix: 'trn1',
    native: 'TRN',
    feeUsd: 1.24,
    minutes: 2,
  },
  {
    id: 'veldra',
    name: 'Veldra',
    prefix: 'vld1',
    native: 'VELD',
    feeUsd: 0.18,
    minutes: 1,
  },
  {
    id: 'quorin',
    name: 'Quorin',
    prefix: 'qrn1',
    native: 'QORI',
    feeUsd: 0.03,
    minutes: 1,
  },
  {
    id: 'lumeth',
    name: 'Lumeth',
    prefix: 'lmh1',
    native: 'LMTH',
    feeUsd: 0.09,
    minutes: 4,
  },
];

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

export const ADDRESS_LENGTH = 42;

export const MONEY: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
};

const PERCENT: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
};

export function networkOf(id: string) {
  const network = NETWORKS.find((candidate) => candidate.id === id);
  return network ?? NETWORKS[0];
}

export function tokenOf(symbol: string) {
  const token = TOKENS.find((candidate) => candidate.symbol === symbol);
  return token ?? TOKENS[0];
}

export function valueOf(token: Token) {
  return token.balance * token.price;
}

export function totalOf(tokens: readonly Token[]) {
  let total = 0;
  for (const token of tokens) {
    total += valueOf(token);
  }
  return total;
}

function formatted(value: number, options: Intl.NumberFormatOptions) {
  const formatter = new Intl.NumberFormat('en-US', options);
  return formatter.format(value);
}

export function usdOf(value: number) {
  const isDust = value > 0 && value < 0.01;
  if (isDust) {
    return 'Under $0.01';
  }
  return formatted(value, MONEY);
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

export function amountOf(value: number) {
  return formatted(value, { maximumFractionDigits: digitsOf(value) });
}

export function tokenAmountOf(value: number, symbol: string) {
  const amount = amountOf(value);
  return `${amount} ${symbol}`;
}

export function percentOf(value: number) {
  const text = formatted(value, PERCENT);
  return `${text}%`;
}

export function changeInkOf(change: number) {
  if (change > 0) {
    return 'text-success-foreground';
  }
  if (change < 0) {
    return 'text-destructive-ink';
  }
  return 'text-muted-foreground';
}

export function minutesOf(minutes: number) {
  if (minutes === 1) {
    return 'About 1 minute';
  }
  return `About ${minutes} minutes`;
}
