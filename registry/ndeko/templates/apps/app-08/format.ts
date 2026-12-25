const GROUPED = new Intl.NumberFormat('en-US');

const PRICE = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MONEY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const SIGNED_MONEY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  signDisplay: 'exceptZero',
});

const PERCENT = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'always',
});

export function groupedOf(value: number) {
  return GROUPED.format(value);
}

export function moneyOf(cents: number) {
  return MONEY.format(cents / 100);
}

export function signedMoneyOf(cents: number) {
  return SIGNED_MONEY.format(cents / 100);
}

export function priceOf(cents: number) {
  return PRICE.format(cents / 100);
}

export function typedPriceOf(cents: number) {
  const dollars = cents / 100;
  return dollars.toFixed(2);
}

export function percentOf(share: number) {
  return PERCENT.format(share);
}

const TYPED_PRICE = /^\$*(\d{1,7})(?:\.(\d{0,2}))?$/;

export function centsOf(text: string) {
  const plain = text.trim().replaceAll(',', '');
  const match = TYPED_PRICE.exec(plain);
  if (!match) {
    return null;
  }
  const [, whole, rest = ''] = match;
  const hundredths = Number(rest.padEnd(2, '0'));
  return Number(whole) * 100 + hundredths;
}

export function clockOf(minute: number) {
  const sinceMidnight = 9 * 60 + minute;
  const hours = Math.floor(sinceMidnight / 60) % 24;
  const minutes = sinceMidnight % 60;
  const paddedHours = String(hours).padStart(2, '0');
  const paddedMinutes = String(minutes).padStart(2, '0');
  return `${paddedHours}:${paddedMinutes}`;
}
