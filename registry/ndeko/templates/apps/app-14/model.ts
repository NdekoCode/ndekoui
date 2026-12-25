import type { Dispatch, SetStateAction } from 'react';

import {
  CUSTOMERS,
  customerOf,
  productOf,
  PRODUCTS,
  STARTING_ORDERS,
  type Customer,
  type Product,
} from './data';
import { countLabelOf, moneyOf } from './format';

export type Page = 'Orders' | 'Products' | 'Customers';

export const PAGES: readonly Page[] = ['Orders', 'Products', 'Customers'];

export type Stage = 'new' | 'packed' | 'shipped' | 'delivered' | 'cancelled';

export type StageFilter = Stage | 'all';

const STAGES: readonly Stage[] = [
  'new',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

export const STEPS: readonly Stage[] = [
  'new',
  'packed',
  'shipped',
  'delivered',
];

export const STAGE_LABELS: Record<Stage, string> = {
  new: 'To pack',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export type Line = {
  product: string;
  quantity: number;
  isPicked: boolean;
};

export type Order = {
  number: number;
  customer: string;
  placed: string;
  stage: Stage;
  // NOTE: In cents.
  shipping: number;
  lines: readonly Line[];
  tracking: string;
};

export type StockLevel = 'good' | 'low' | 'out';

export const LEVEL_LABELS: Record<StockLevel, string> = {
  good: 'In stock',
  low: 'Low',
  out: 'Out of stock',
};

export type LineRow = Line & {
  item: Product;
  shortage: string | null;
};

export type ProductRow = {
  product: Product;
  count: number;
  level: StockLevel;
  waiting: number;
};

export type CustomerRow = {
  customer: Customer;
  orders: string;
  spent: string;
  last: string;
};

export type Shop = {
  page: Page;
  orders: readonly Order[];
  // NOTE: Pieces in stock, by product id.
  counts: Readonly<Record<string, number>>;
  orderQuery: string;
  stageFilter: StageFilter;
  openOrder: number | null;
  isDetailShown: boolean;
  trackingDraft: string;
  trackingError: string | null;
  productQuery: string;
  showsLowOnly: boolean;
  customerQuery: string;
  spoken: string;
};

export type ShopProps = {
  shop: Shop;
  setShop: Dispatch<SetStateAction<Shop>>;
};

const STARTING_COUNTS = PRODUCTS.map((product) => [product.id, product.stock]);

export const FIRST_SHOP: Shop = {
  page: 'Orders',
  orders: STARTING_ORDERS,
  counts: Object.fromEntries(STARTING_COUNTS),
  orderQuery: '',
  stageFilter: 'all',
  openOrder: 2045,
  isDetailShown: false,
  trackingDraft: '',
  trackingError: null,
  productQuery: '',
  showsLowOnly: false,
  customerQuery: '',
  spoken: '',
};

function sumOf(values: readonly number[]) {
  return values.reduce((total, value) => total + value, 0);
}

export function lineTotalOf(line: Line) {
  return productOf(line.product).price * line.quantity;
}

export function subtotalOf(order: Order) {
  return sumOf(order.lines.map(lineTotalOf));
}

export function totalOf(order: Order) {
  return subtotalOf(order) + order.shipping;
}

export function itemsLabelOf(order: Order) {
  const count = sumOf(order.lines.map((line) => line.quantity));
  return countLabelOf(count, 'item', 'items');
}

export function withPage(shop: Shop, page: Page): Shop {
  return { ...shop, page, isDetailShown: false };
}

export function ordersIn(shop: Shop, stage: Stage) {
  return shop.orders.filter((order) => order.stage === stage);
}

export function stageSegmentsOf(shop: Shop) {
  const all: { value: StageFilter; label: string } = {
    value: 'all',
    label: `All ${shop.orders.length}`,
  };
  const stages = STAGES.map((stage) => ({
    value: stage,
    label: `${STAGE_LABELS[stage]} ${ordersIn(shop, stage).length}`,
  }));
  return [all, ...stages];
}

function isWanted(shop: Shop, order: Order) {
  const { stageFilter } = shop;
  const hasStage = stageFilter === 'all' || order.stage === stageFilter;
  const wanted = shop.orderQuery.trim().toLowerCase();
  const customer = customerOf(order.customer).name.toLowerCase();
  const digits = wanted.replace(/^#+/, '');
  const hasName = customer.includes(wanted);
  const hasNumber = String(order.number).includes(digits);
  const hasWords = hasName || hasNumber;
  return hasStage && hasWords;
}

export function shownOrdersOf(shop: Shop) {
  return shop.orders.filter((order) => isWanted(shop, order));
}

function paidTotalOf(orders: readonly Order[]) {
  const paid = orders.filter((order) => order.stage !== 'cancelled');
  return moneyOf(sumOf(paid.map(totalOf)));
}

export function shownTotalOf(shop: Shop) {
  return paidTotalOf(shownOrdersOf(shop));
}

export function figuresOf(shop: Shop) {
  const toPack = ordersIn(shop, 'new');
  const products = countLabelOf(PRODUCTS.length, 'product', 'products');
  return [
    {
      label: 'To pack',
      value: toPack.length,
      hint: `${paidTotalOf(toPack)} waiting`,
    },
    {
      label: 'Ready to ship',
      value: ordersIn(shop, 'packed').length,
      hint: 'Pickup at 16:00',
    },
    {
      label: 'On the way',
      value: ordersIn(shop, 'shipped').length,
      hint: 'With Fenmark Post',
    },
    {
      label: 'Low or out',
      value: lowCountOf(shop),
      hint: `of ${products}`,
    },
  ];
}

function opened(shop: Shop, number: number): Shop {
  if (shop.openOrder === number) {
    return shop;
  }
  return {
    ...shop,
    openOrder: number,
    trackingDraft: '',
    trackingError: null,
  };
}

export function withOpen(shop: Shop, number: number): Shop {
  return { ...opened(shop, number), isDetailShown: true };
}

export function withDetailClosed(shop: Shop): Shop {
  return { ...shop, isDetailShown: false };
}

export function withStep(shop: Shop, step: number): Shop {
  const orders = shownOrdersOf(shop);
  if (orders.length === 0) {
    return shop;
  }
  const last = orders.length - 1;
  const from = orders.findIndex((order) => order.number === shop.openOrder);
  const next = Math.min(Math.max(from + step, 0), last);
  return opened(shop, orders[next].number);
}

export function currentOf(shop: Shop) {
  return shop.orders.find((order) => order.number === shop.openOrder);
}

function patchCurrent(shop: Shop, patch: Partial<Order>): Shop {
  const orders = shop.orders.map((order) => {
    if (order.number !== shop.openOrder) {
      return order;
    }
    return { ...order, ...patch };
  });
  return { ...shop, orders };
}

function withStock(shop: Shop, id: string, count: number): Shop {
  const counts = { ...shop.counts, [id]: Math.max(count, 0) };
  return { ...shop, counts };
}

// NOTE: `direction` is 1 to put the lines back on the shelf, -1 to take them.
function withLinesMoved(
  shop: Shop,
  lines: readonly Line[],
  direction: 1 | -1
): Shop {
  let next = shop;
  for (const { product, quantity } of lines) {
    const count = next.counts[product] + quantity * direction;
    next = withStock(next, product, count);
  }
  return next;
}

function shortageOf(shop: Shop, order: Order, line: Line) {
  const onShelf = shop.counts[line.product];
  const isShort = order.stage === 'new' && onShelf < line.quantity;
  if (!isShort) {
    return null;
  }
  return `${onShelf} on the shelf`;
}

export function lineRowsOf(shop: Shop, order: Order): LineRow[] {
  return order.lines.map((line) => ({
    ...line,
    item: productOf(line.product),
    shortage: shortageOf(shop, order, line),
  }));
}

export function withPickToggled(shop: Shop, index: number): Shop {
  const order = currentOf(shop);
  if (order?.stage !== 'new') {
    return shop;
  }
  const lines = order.lines.map((line, place) => {
    if (place !== index) {
      return line;
    }
    return { ...line, isPicked: !line.isPicked };
  });
  return patchCurrent(shop, { lines });
}

function hasShortage(shop: Shop, order: Order) {
  return order.lines.some((line) => shortageOf(shop, order, line) !== null);
}

export function packHintOf(shop: Shop, order: Order) {
  if (hasShortage(shop, order)) {
    return 'Restock the missing items before packing';
  }
  const left = order.lines.filter((line) => !line.isPicked).length;
  if (left === 0) {
    return 'Everything is picked';
  }
  return `Tick ${countLabelOf(left, 'line', 'lines')} as you pick them`;
}

export function canPack(shop: Shop, order: Order) {
  const isPicked = order.lines.every((line) => line.isPicked);
  return isPicked && !hasShortage(shop, order);
}

function withStage(shop: Shop, stage: Stage): Shop {
  const label = STAGE_LABELS[stage].toLowerCase();
  return {
    ...patchCurrent(shop, { stage }),
    spoken: `Order ${shop.openOrder} is now ${label}`,
  };
}

export function withPacked(shop: Shop): Shop {
  const order = currentOf(shop);
  if (!order || !canPack(shop, order)) {
    return shop;
  }
  const taken = withLinesMoved(shop, order.lines, -1);
  return withStage(taken, 'packed');
}

export function withTrackingDraft(shop: Shop, text: string): Shop {
  return { ...shop, trackingDraft: text.toUpperCase(), trackingError: null };
}

function trackingProblemOf(tracking: string) {
  if (tracking === '') {
    return 'Enter the number on the parcel label';
  }
  const isPlain = /^[a-z0-9]+$/i.test(tracking);
  if (!isPlain) {
    return 'Use letters and digits only';
  }
  if (tracking.length < 8) {
    return 'A tracking number has at least 8 characters';
  }
  return null;
}

export function withShipped(shop: Shop): Shop {
  const tracking = shop.trackingDraft.trim();
  const problem = trackingProblemOf(tracking);
  if (problem) {
    return { ...shop, trackingError: problem };
  }
  const labelled = patchCurrent(shop, { tracking });
  const cleared = { ...labelled, trackingDraft: '', trackingError: null };
  return withStage(cleared, 'shipped');
}

export function withDelivered(shop: Shop) {
  return withStage(shop, 'delivered');
}

function withLinesReturned(shop: Shop, order: Order) {
  const hasLeftShelf = order.stage !== 'new' && order.stage !== 'cancelled';
  if (!hasLeftShelf) {
    return shop;
  }
  return withLinesMoved(shop, order.lines, 1);
}

export function withCancelled(shop: Shop): Shop {
  const order = currentOf(shop);
  if (!order) {
    return shop;
  }
  const returned = withLinesReturned(shop, order);
  const lines = order.lines.map((line) => ({ ...line, isPicked: false }));
  return withStage(patchCurrent(returned, { lines }), 'cancelled');
}

export function withReopened(shop: Shop) {
  return withStage(shop, 'new');
}

function levelOf(count: number, reorderAt: number): StockLevel {
  if (count === 0) {
    return 'out';
  }
  if (count <= reorderAt) {
    return 'low';
  }
  return 'good';
}

function waitingFor(shop: Shop, id: string) {
  const lines = ordersIn(shop, 'new').flatMap((order) => order.lines);
  const wanted = lines.filter((line) => line.product === id);
  return sumOf(wanted.map((line) => line.quantity));
}

function allProductRowsOf(shop: Shop): ProductRow[] {
  return PRODUCTS.map((product) => {
    const count = shop.counts[product.id];
    return {
      product,
      count,
      level: levelOf(count, product.reorderAt),
      waiting: waitingFor(shop, product.id),
    };
  });
}

export function lowCountOf(shop: Shop) {
  return allProductRowsOf(shop).filter((row) => row.level !== 'good').length;
}

export function productRowsOf(shop: Shop) {
  const wanted = shop.productQuery.trim().toLowerCase();
  return allProductRowsOf(shop).filter(({ product, level }) => {
    const texts = [product.name, product.sku, product.shelf];
    const hasWords = texts.some((text) => text.toLowerCase().includes(wanted));
    const passesLevel = level !== 'good' || !shop.showsLowOnly;
    return hasWords && passesLevel;
  });
}

function withCount(shop: Shop, id: string, count: number): Shop {
  const stocked = withStock(shop, id, count);
  return {
    ...stocked,
    spoken: `${productOf(id).name}: ${stocked.counts[id]} in stock`,
  };
}

export function withAdjusted(shop: Shop, id: string, change: number) {
  return withCount(shop, id, shop.counts[id] + change);
}

export function withRestocked(shop: Shop, id: string) {
  return withCount(shop, id, productOf(id).target);
}

function customerRowOf(shop: Shop, customer: Customer): CustomerRow {
  const own = shop.orders.filter((order) => order.customer === customer.id);
  return {
    customer,
    orders: countLabelOf(own.length, 'order', 'orders'),
    spent: paidTotalOf(own),
    last: own[0]?.placed ?? 'No order yet',
  };
}

export function customerRowsOf(shop: Shop) {
  const wanted = shop.customerQuery.trim().toLowerCase();
  const customers = CUSTOMERS.filter(({ name, town }) => {
    const hasName = name.toLowerCase().includes(wanted);
    const hasTown = town.toLowerCase().includes(wanted);
    return hasName || hasTown;
  });
  return customers.map((customer) => customerRowOf(shop, customer));
}

export function withOrdersOf(shop: Shop, name: string): Shop {
  const filtered: Shop = {
    ...shop,
    page: 'Orders',
    stageFilter: 'all',
    orderQuery: name,
    isDetailShown: false,
  };
  const [first] = shownOrdersOf(filtered);
  return { ...filtered, openOrder: first?.number ?? null };
}
