import { moneyOf as dollarsOf } from '@/registry/ndeko/ui/sparkline';

const AMOUNT = /^(\d{1,7})(?:\.(\d{0,2}))?$/;

export function moneyOf(cents: number) {
  return dollarsOf(cents / 100);
}

export function plainOf(cents: number) {
  const dollars = cents / 100;
  return dollars.toFixed(2);
}

export function centsOf(text: string) {
  const digits = text.trim().replaceAll(/[$,]/g, '');
  const match = AMOUNT.exec(digits);
  if (!match) {
    return null;
  }
  const [, whole, decimals = ''] = match;
  const cents = decimals.padEnd(2, '0');
  return Number(whole) * 100 + Number(cents);
}
