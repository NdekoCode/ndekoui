export type Status = 'draft' | 'packed' | 'shipped' | 'late';

export const STATUSES: Status[] = ['draft', 'packed', 'shipped', 'late'];

export const STATUS_LABEL: Record<Status, string> = {
  draft: 'Draft',
  packed: 'Packed',
  shipped: 'Shipped',
  late: 'Late',
};

export type Column =
  'customer' | 'region' | 'status' | 'owner' | 'due' | 'amount';

export const COLUMNS: Column[] = [
  'customer',
  'region',
  'status',
  'owner',
  'due',
  'amount',
];

export const COLUMN_LABEL: Record<Column, string> = {
  customer: 'Customer',
  region: 'Region',
  status: 'Status',
  owner: 'Owner',
  due: 'Due',
  amount: 'Amount',
};

export function alignClassOf(column: Column) {
  if (column === 'amount') {
    return 'text-right tabular-nums';
  }
  return 'text-left';
}

export type Order = {
  id: number;
  customer: string;
  region: string;
  status: Status;
  owner: string;
  dueDay: number;
  amount: number;
};

export const REGIONS = ['Coast', 'Highlands', 'Valley'];

export const OWNERS = [
  'Ines Varga',
  'Milo Brandt',
  'Suri Okafor',
  'Tove Lindahl',
];

export const ORDERS: Order[] = [
  {
    id: 4101,
    customer: 'Alder Bakery',
    region: 'Coast',
    status: 'packed',
    owner: 'Ines Varga',
    dueDay: 4,
    amount: 1840,
  },
  {
    id: 4102,
    customer: 'Bluestem Market',
    region: 'Valley',
    status: 'shipped',
    owner: 'Milo Brandt',
    dueDay: 2,
    amount: 6120,
  },
  {
    id: 4103,
    customer: 'Cobble and Rye',
    region: 'Highlands',
    status: 'late',
    owner: 'Suri Okafor',
    dueDay: 1,
    amount: 975,
  },
  {
    id: 4104,
    customer: 'Dune Pantry',
    region: 'Coast',
    status: 'draft',
    owner: 'Tove Lindahl',
    dueDay: 11,
    amount: 3310,
  },
  {
    id: 4105,
    customer: 'Elm Street Kitchen',
    region: 'Valley',
    status: 'packed',
    owner: 'Ines Varga',
    dueDay: 6,
    amount: 2460,
  },
  {
    id: 4106,
    customer: 'Fennel House',
    region: 'Highlands',
    status: 'shipped',
    owner: 'Tove Lindahl',
    dueDay: 3,
    amount: 4785,
  },
  {
    id: 4107,
    customer: 'Granary Nine',
    region: 'Coast',
    status: 'shipped',
    owner: 'Milo Brandt',
    dueDay: 5,
    amount: 7240,
  },
  {
    id: 4108,
    customer: 'Hearth Supply',
    region: 'Valley',
    status: 'draft',
    owner: 'Suri Okafor',
    dueDay: 14,
    amount: 1290,
  },
  {
    id: 4109,
    customer: 'Ivy Lane Deli',
    region: 'Highlands',
    status: 'late',
    owner: 'Ines Varga',
    dueDay: 1,
    amount: 560,
  },
  {
    id: 4110,
    customer: 'Juniper Foods',
    region: 'Coast',
    status: 'packed',
    owner: 'Suri Okafor',
    dueDay: 8,
    amount: 3975,
  },
  {
    id: 4111,
    customer: 'Kestrel Coffee',
    region: 'Valley',
    status: 'draft',
    owner: 'Milo Brandt',
    dueDay: 12,
    amount: 2015,
  },
  {
    id: 4112,
    customer: 'Larder and Co',
    region: 'Highlands',
    status: 'packed',
    owner: 'Tove Lindahl',
    dueDay: 7,
    amount: 5630,
  },
];

export function groupedDigits(value: number) {
  return value.toLocaleString('en-US');
}

export function amountText(amount: number) {
  return `$${groupedDigits(amount)}`;
}

export function textOf(order: Order, column: Column) {
  if (column === 'status') {
    return STATUS_LABEL[order.status];
  }
  if (column === 'due') {
    return `${order.dueDay} Mar`;
  }
  if (column === 'amount') {
    return amountText(order.amount);
  }
  return order[column];
}

export function compareOrders(first: Order, second: Order, column: Column) {
  if (column === 'due') {
    return first.dueDay - second.dueDay;
  }
  if (column === 'amount') {
    return first.amount - second.amount;
  }
  return textOf(first, column).localeCompare(textOf(second, column), 'en');
}

export function totalOf(orders: Order[]) {
  let total = 0;
  for (const order of orders) {
    total += order.amount;
  }
  return total;
}
