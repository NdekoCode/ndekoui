const MONEY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function moneyOf(cents: number) {
  return MONEY.format(cents / 100);
}

export function countLabelOf(count: number, one: string, many: string) {
  if (count === 1) {
    return `1 ${one}`;
  }
  return `${count} ${many}`;
}
