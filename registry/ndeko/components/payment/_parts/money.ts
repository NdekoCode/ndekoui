export const MONEY: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
};

const FORMATTER = new Intl.NumberFormat('en-US', MONEY);

const CENT_DIGITS = 2;

export function moneyOf(value: number) {
  return FORMATTER.format(value);
}

export function centsOf(value: number) {
  return Math.round(value * 100);
}

export function moneyOfCents(cents: number) {
  return moneyOf(cents / 100);
}

export function moneyTextOf(typed: string) {
  const dotted = typed.replaceAll(',', '.');
  const text = dotted.replace(/[^\d.]/g, '');
  const dot = text.indexOf('.');
  if (dot === -1) {
    return text;
  }
  const whole = text.slice(0, dot);
  const fraction = text.slice(dot).replaceAll('.', '');
  const kept = fraction.slice(0, CENT_DIGITS);
  return `${whole}.${kept}`;
}
