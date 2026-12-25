export const UNIT = 10_000;

const AMOUNT = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });

const MONEY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const PERCENT = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'always',
});

export function moneyOf(cents: number) {
  return MONEY.format(cents / 100);
}

export function amountOf(units: number) {
  return AMOUNT.format(units / UNIT);
}

export function typedAmountOf(units: number) {
  return amountOf(units).replaceAll(',', '');
}

const TYPED_AMOUNT = /^(\d{1,9})(?:\.(\d{0,4}))?$/;

export function unitsOf(text: string) {
  const plain = text.trim().replaceAll(',', '');
  const match = TYPED_AMOUNT.exec(plain);
  if (!match) {
    return 0;
  }
  const [, whole, rest = ''] = match;
  const fraction = Number(rest.padEnd(4, '0'));
  return Number(whole) * UNIT + fraction;
}

// NOTE: the whole part is multiplied apart, because the full product can pass the largest exact integer.
export function scaled(value: number, factor: number, divisor: number) {
  const whole = Math.floor(value / divisor);
  const rest = value % divisor;
  const scaledRest = Math.floor((rest * factor) / divisor);
  return whole * factor + scaledRest;
}

export function worthOf(units: number, cents: number) {
  return scaled(units, cents, UNIT);
}

export function changeOf(basisPoints: number) {
  return PERCENT.format(basisPoints / 10_000);
}

export function shortAddressOf(address: string) {
  if (address.length < 14) {
    return address;
  }
  const start = address.slice(0, 7);
  const end = address.slice(-5);
  return `${start}...${end}`;
}
