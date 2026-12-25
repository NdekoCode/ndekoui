import { figureOf } from '@/registry/ndeko/ui/sparkline';

const FEE_RATE = 0.0005;

const LOWEST_FEE = 1;

export type Side = 'buy' | 'sell';

export type Order = {
  symbol: string;
  side: Side;
  quantity: number;
  price: number;
};

const SIDE_WORDS: Record<Side, string> = {
  buy: 'Buy',
  sell: 'Sell',
};

export const SIDE_SEGMENTS: { value: Side; label: string }[] = [
  { value: 'buy', label: 'Buy' },
  { value: 'sell', label: 'Sell' },
];

export function valueOf(order: Order) {
  return order.quantity * order.price;
}

function feeOfValue(value: number) {
  if (value <= 0) {
    return 0;
  }
  return Math.max(value * FEE_RATE, LOWEST_FEE);
}

export function feeOf(order: Order) {
  return feeOfValue(valueOf(order));
}

export function totalOf(order: Order) {
  const value = valueOf(order);
  const fee = feeOf(order);
  if (order.side === 'buy') {
    return value + fee;
  }
  return value - fee;
}

export function orderWordsOf(order: Order) {
  const side = SIDE_WORDS[order.side];
  const quantity = figureOf(order.quantity, 0);
  return `${side} ${quantity} ${order.symbol}`;
}

export function quantityFrom(text: string) {
  const digits = text.trim().replaceAll(',', '');
  const isWhole = /^\d+$/.test(digits);
  const quantity = Number(digits);
  const isUsable = isWhole && quantity > 0;
  if (!isUsable) {
    return undefined;
  }
  return quantity;
}

export function affordableOf(cash: number, price: number) {
  if (price <= 0) {
    return 0;
  }
  let quantity = Math.max(Math.floor(cash / price), 0);
  while (quantity > 0) {
    const value = quantity * price;
    const total = value + feeOfValue(value);
    if (total <= cash) {
      break;
    }
    quantity -= 1;
  }
  return quantity;
}
