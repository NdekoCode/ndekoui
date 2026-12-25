const MONEY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export function moneyOf(cents: number) {
  return MONEY.format(cents / 100);
}

export function signedMoneyOf(cents: number) {
  const text = moneyOf(cents);
  if (cents > 0) {
    return `+${text}`;
  }
  return text;
}

export function countLabelOf(count: number, one: string, many: string) {
  if (count === 1) {
    return `1 ${one}`;
  }
  return `${count} ${many}`;
}

const AMOUNT = /^(\d{1,7})(?:\.(\d{0,2}))?$/;

export function centsOf(text: string) {
  const bare = text.trim().replace(/^\$+/, '');
  const plain = bare.replaceAll(',', '');
  const match = AMOUNT.exec(plain);
  if (!match) {
    return null;
  }
  const [, whole, rest = ''] = match;
  const hundredths = rest.padEnd(2, '0');
  const cents = Number(`${whole}${hundredths}`);
  if (cents === 0) {
    return null;
  }
  return cents;
}
