import { priceOf, type Board } from './live';
import { isTouched, totalOf, valueOf, type Order } from './ticket';

type Holding = {
  symbol: string;
  quantity: number;
  cost: number;
};

export type Working = {
  id: number;
  order: Order;
};

export type Desk = {
  cash: number;
  holdings: readonly Holding[];
  orders: readonly Working[];
  nextId: number;
};

export const FIRST_DESK: Desk = {
  cash: 18_450,
  holdings: [
    { symbol: 'HLDN', quantity: 40, cost: 172.4 },
    { symbol: 'NVRA', quantity: 110, cost: 60.2 },
  ],
  orders: [
    {
      id: 1,
      order: {
        symbol: 'HLDN',
        side: 'buy',
        kind: 'limit',
        quantity: 20,
        price: 181.4,
      },
    },
  ],
  nextId: 2,
};

export function holdingOf(desk: Desk, symbol: string) {
  return desk.holdings.find((holding) => holding.symbol === symbol);
}

export function availableCashOf(desk: Desk) {
  let cash = desk.cash;
  for (const { order } of desk.orders) {
    if (order.side === 'buy') {
      cash -= totalOf(order);
    }
  }
  return Math.max(cash, 0);
}

export function sellableOf(desk: Desk, symbol: string) {
  let quantity = holdingOf(desk, symbol)?.quantity ?? 0;
  for (const { order } of desk.orders) {
    const isSale = order.side === 'sell';
    const isSame = order.symbol === symbol;
    if (isSame && isSale) {
      quantity -= order.quantity;
    }
  }
  return Math.max(quantity, 0);
}

function boughtHoldingsOf(holdings: readonly Holding[], order: Order) {
  const { symbol, quantity, price } = order;
  const isKnown = holdings.some((holding) => holding.symbol === symbol);
  if (!isKnown) {
    return [...holdings, { symbol, quantity, cost: price }];
  }
  return holdings.map((holding) => {
    if (holding.symbol !== symbol) {
      return holding;
    }
    const paid = holding.quantity * holding.cost + valueOf(order);
    const held = holding.quantity + quantity;
    return { symbol, quantity: held, cost: paid / held };
  });
}

function soldHoldingsOf(holdings: readonly Holding[], order: Order) {
  const left = holdings.map((holding) => {
    if (holding.symbol !== order.symbol) {
      return holding;
    }
    return { ...holding, quantity: holding.quantity - order.quantity };
  });
  return left.filter((holding) => holding.quantity > 0);
}

function filledDeskOf(desk: Desk, order: Order, price: number): Desk {
  const done = { ...order, price };
  if (done.side === 'buy') {
    const cash = desk.cash - totalOf(done);
    return { ...desk, cash, holdings: boughtHoldingsOf(desk.holdings, done) };
  }
  const cash = desk.cash + totalOf(done);
  return { ...desk, cash, holdings: soldHoldingsOf(desk.holdings, done) };
}

export function placedDeskOf(desk: Desk, order: Order, last: number): Desk {
  if (isTouched(order, last)) {
    return filledDeskOf(desk, order, last);
  }
  const working = { id: desk.nextId, order };
  return {
    ...desk,
    orders: [...desk.orders, working],
    nextId: desk.nextId + 1,
  };
}

export function withoutOrder(desk: Desk, id: number): Desk {
  const orders = desk.orders.filter((working) => working.id !== id);
  return { ...desk, orders };
}

export function repricedDeskOf(desk: Desk, id: number, price: number): Desk {
  const orders = desk.orders.map((working) => {
    if (working.id !== id) {
      return working;
    }
    return { id, order: { ...working.order, price } };
  });
  return { ...desk, orders };
}

export function touchedOrdersOf(desk: Desk, board: Board) {
  return desk.orders.filter(({ order }) => {
    const last = priceOf(board, order.symbol);
    return isTouched(order, last);
  });
}

export function settledDeskOf(
  desk: Desk,
  touched: readonly Working[],
  board: Board
) {
  let settled = desk;
  for (const { id, order } of touched) {
    const last = priceOf(board, order.symbol);
    settled = filledDeskOf(withoutOrder(settled, id), order, last);
  }
  return settled;
}
