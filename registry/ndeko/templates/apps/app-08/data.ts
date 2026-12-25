export type Listing = {
  symbol: string;
  name: string;
  sector: string;
  // NOTE: in cents, like every price here.
  close: number;
};

export const LISTINGS: Listing[] = [
  {
    symbol: 'ORVX',
    name: 'Orvane Minerals',
    sector: 'Materials',
    close: 8_412,
  },
  {
    symbol: 'TLWD',
    name: 'Tallowood Energy',
    sector: 'Utilities',
    close: 14_236,
  },
  {
    symbol: 'PNHV',
    name: 'Pinehaven Freight',
    sector: 'Transport',
    close: 5_178,
  },
  {
    symbol: 'QSTR',
    name: 'Quillstar Optics',
    sector: 'Hardware',
    close: 31_690,
  },
  { symbol: 'MRBW', name: 'Marrowbell Foods', sector: 'Food', close: 2_944 },
  {
    symbol: 'SLKD',
    name: 'Silkdale Textiles',
    sector: 'Apparel',
    close: 6_705,
  },
  {
    symbol: 'GRNH',
    name: 'Greenholt Rail',
    sector: 'Transport',
    close: 19_850,
  },
];

export const STARTING_CASH = 2_486_350;

export type Lot = {
  listing: number;
  shares: number;
  average: number;
};

export const STARTING_LOTS: Lot[] = [
  { listing: 0, shares: 120, average: 8_290 },
  { listing: 3, shares: 40, average: 32_115 },
  { listing: 4, shares: 300, average: 2_871 },
];

export type Side = 'buy' | 'sell';

export type RestingOrder = {
  id: number;
  listing: number;
  side: Side;
  shares: number;
  limit: number;
};

export const STARTING_ORDERS: RestingOrder[] = [
  { id: 1, listing: 1, side: 'buy', shares: 50, limit: 14_020 },
  { id: 2, listing: 3, side: 'sell', shares: 20, limit: 32_400 },
];
