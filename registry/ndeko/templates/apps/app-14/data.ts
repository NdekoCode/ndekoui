import type { Line, Order, Stage } from './model';

export const SHOP_NAME = 'Fennmoor Goods';

export const OWNER_NAME = 'Ines Calloway';

export type ProductKind =
  | 'mug'
  | 'notebook'
  | 'planter'
  | 'candle'
  | 'lamp'
  | 'tote'
  | 'umbrella'
  | 'shears'
  | 'print'
  | 'clock';

export type Product = {
  id: string;
  name: string;
  sku: string;
  kind: ProductKind;
  shelf: string;
  // NOTE: In cents.
  price: number;
  stock: number;
  reorderAt: number;
  target: number;
};

export const PRODUCTS: readonly Product[] = [
  {
    id: 'mug',
    name: 'Speckled stoneware mug',
    sku: 'FG-1004',
    kind: 'mug',
    shelf: 'Kitchen',
    price: 1_850,
    stock: 64,
    reorderAt: 20,
    target: 80,
  },
  {
    id: 'notebook',
    name: 'Clothbound notebook',
    sku: 'FG-1011',
    kind: 'notebook',
    shelf: 'Desk',
    price: 1_400,
    stock: 12,
    reorderAt: 25,
    target: 90,
  },
  {
    id: 'planter',
    name: 'Terracotta planter with saucer',
    sku: 'FG-1023',
    kind: 'planter',
    shelf: 'Garden',
    price: 3_200,
    stock: 31,
    reorderAt: 10,
    target: 40,
  },
  {
    id: 'candle',
    name: 'Cedar and moss candle',
    sku: 'FG-1030',
    kind: 'candle',
    shelf: 'Home',
    price: 2_400,
    stock: 0,
    reorderAt: 15,
    target: 60,
  },
  {
    id: 'lamp',
    name: 'Folding paper lamp',
    sku: 'FG-1042',
    kind: 'lamp',
    shelf: 'Home',
    price: 7_900,
    stock: 9,
    reorderAt: 6,
    target: 18,
  },
  {
    id: 'tote',
    name: 'Waxed canvas tote',
    sku: 'FG-1055',
    kind: 'tote',
    shelf: 'Carry',
    price: 4_600,
    stock: 27,
    reorderAt: 12,
    target: 45,
  },
  {
    id: 'umbrella',
    name: 'Ash handle umbrella',
    sku: 'FG-1061',
    kind: 'umbrella',
    shelf: 'Carry',
    price: 5_800,
    stock: 5,
    reorderAt: 8,
    target: 24,
  },
  {
    id: 'shears',
    name: 'Forged garden shears',
    sku: 'FG-1068',
    kind: 'shears',
    shelf: 'Garden',
    price: 3_900,
    stock: 18,
    reorderAt: 8,
    target: 30,
  },
  {
    id: 'print',
    name: 'Fen at dusk print, A3',
    sku: 'FG-1074',
    kind: 'print',
    shelf: 'Home',
    price: 2_900,
    stock: 40,
    reorderAt: 10,
    target: 50,
  },
  {
    id: 'clock',
    name: 'Oak wall clock',
    sku: 'FG-1080',
    kind: 'clock',
    shelf: 'Home',
    price: 8_400,
    stock: 7,
    reorderAt: 5,
    target: 15,
  },
];

export function productOf(id: string) {
  const found = PRODUCTS.find((product) => product.id === id);
  return found ?? PRODUCTS[0];
}

export type Customer = {
  id: string;
  name: string;
  email: string;
  town: string;
  address: string;
  since: string;
};

export const CUSTOMERS: readonly Customer[] = [
  {
    id: 'maren',
    name: 'Maren Oduya',
    email: 'maren@oduya.example',
    town: 'Harrowgate Quay',
    address: '14 Cooper Row',
    since: 'Mar 2024',
  },
  {
    id: 'tobias',
    name: 'Tobias Lindqvist',
    email: 'tobias@lindqvist.example',
    town: 'Ostervik',
    address: '3 Mill Passage',
    since: 'Nov 2024',
  },
  {
    id: 'priya',
    name: 'Priya Venkataraman',
    email: 'priya@venkat.example',
    town: 'Lower Saltmarsh',
    address: 'Flat 9, 61 Tannery Street',
    since: 'Jan 2025',
  },
  {
    id: 'emeka',
    name: 'Emeka Balogun',
    email: 'emeka@balogun.example',
    town: 'Wrenhill',
    address: '27 Orchard Lane',
    since: 'Jun 2025',
  },
  {
    id: 'sofia',
    name: 'Sofia Marchetti',
    email: 'sofia@marchetti.example',
    town: 'Castel Verro',
    address: '8 Via del Forno',
    since: 'Aug 2025',
  },
  {
    id: 'jonah',
    name: 'Jonah Whitcombe-Ferreira',
    email: 'jonah@whitcombe.example',
    town: 'Alder Point',
    address: '102 Lighthouse Road',
    since: 'Feb 2026',
  },
  {
    id: 'yuki',
    name: 'Yuki Tanabe',
    email: 'yuki@tanabe.example',
    town: 'Minami Cove',
    address: '5 Harbour Steps',
    since: 'May 2026',
  },
];

export function customerOf(id: string) {
  const found = CUSTOMERS.find((customer) => customer.id === id);
  return found ?? CUSTOMERS[0];
}

function line(product: string, quantity: number): Line {
  return { product, quantity, isPicked: false };
}

function picked(product: string, quantity: number): Line {
  return { product, quantity, isPicked: true };
}

function order(
  number: number,
  customer: string,
  placed: string,
  stage: Stage,
  shipping: number,
  lines: readonly Line[],
  tracking = ''
): Order {
  return { number, customer, placed, stage, shipping, lines, tracking };
}

export const STARTING_ORDERS: readonly Order[] = [
  order(2045, 'priya', 'Dec 23, 10:42', 'new', 450, [
    line('mug', 2),
    line('notebook', 3),
    line('tote', 1),
  ]),
  order(2044, 'jonah', 'Dec 23, 09:15', 'new', 900, [
    line('candle', 2),
    line('planter', 1),
  ]),
  order(2043, 'yuki', 'Dec 22, 21:37', 'new', 1_200, [
    line('umbrella', 1),
    line('print', 1),
  ]),
  order(2041, 'maren', 'Dec 22, 14:03', 'packed', 450, [
    picked('clock', 1),
    picked('mug', 1),
  ]),
  order(2040, 'emeka', 'Dec 22, 08:26', 'packed', 650, [picked('shears', 2)]),
  order(
    2038,
    'sofia',
    'Dec 21, 16:20',
    'shipped',
    650,
    [picked('lamp', 1), picked('print', 2)],
    'FMP48213077'
  ),
  order(
    2036,
    'tobias',
    'Dec 20, 11:05',
    'shipped',
    900,
    [picked('clock', 1)],
    'FMP48209951'
  ),
  order(
    2031,
    'maren',
    'Dec 17, 09:48',
    'delivered',
    450,
    [picked('mug', 4), picked('notebook', 2)],
    'FMP48190264'
  ),
  order(
    2029,
    'emeka',
    'Dec 16, 18:31',
    'delivered',
    650,
    [picked('shears', 1), picked('planter', 2)],
    'FMP48187730'
  ),
  order(2027, 'sofia', 'Dec 15, 12:12', 'cancelled', 450, [line('candle', 1)]),
];
