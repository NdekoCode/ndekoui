import { getCardNumberError, getExpiryDateError } from 'react-payment-inputs';
import images from 'react-payment-inputs/images';

import { CreditCardIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

export const EXAMPLE_CARD = '4242 4242 4242 4242';

const LONGEST_NUMBER = 23;

const MARK = 'h-4 w-6 shrink-0 overflow-hidden rounded-[3px]';

const DATE_SEPARATOR = ' / ';

const CARD_IMAGES = images as unknown as Record<string, React.ReactElement>;

const DEFAULT_CODE_LENGTH = 3;

export type CardBrand = {
  name: string;
  image: string;
  startPattern: RegExp;
  codeLength: number;
};

// NOTE: the first pattern that matches wins, so the order counts.
export const CARD_BRANDS = {
  visa: {
    name: 'Visa',
    image: 'visa',
    startPattern: /^4/,
    codeLength: 3,
  },
  mastercard: {
    name: 'Mastercard',
    image: 'mastercard',
    startPattern: /^(5[1-5]|677189)|^(222[1-9]|2[3-6]\d{2}|27[0-1]\d|2720)/,
    codeLength: 3,
  },
  americanExpress: {
    name: 'American Express',
    image: 'amex',
    startPattern: /^3[47]/,
    codeLength: 4,
  },
  dinersClub: {
    name: 'Diners Club',
    image: 'dinersclub',
    startPattern: /^(36|38|30[0-5])/,
    codeLength: 3,
  },
  discover: {
    name: 'Discover',
    image: 'discover',
    startPattern: /^(6011|65|64[4-9]|622)/,
    codeLength: 3,
  },
  jcb: {
    name: 'JCB',
    image: 'jcb',
    startPattern: /^35/,
    codeLength: 3,
  },
  unionPay: {
    name: 'UnionPay',
    image: 'unionpay',
    startPattern: /^62/,
    codeLength: 3,
  },
  maestro: {
    name: 'Maestro',
    image: 'placeholder',
    startPattern: /^(5018|5020|5038|6304|6703|6708|6759|676[1-3])/,
    codeLength: 3,
  },
  elo: {
    name: 'Elo',
    image: 'placeholder',
    startPattern:
      /^(4011(78|79)|43(1274|8935)|45(1416|7393|763(1|2))|50(4175|6699|67[0-7][0-9]|9000)|627780|63(6297|6368)|650(03([^4])|04([0-9])|05(0|1)|4(0[5-9]|3[0-9]|8[5-9]|9[0-9])|5([0-2][0-9]|3[0-8])|9([2-6][0-9]|7[0-8])|541|700|720|901)|651652|655000|655021)/,
    codeLength: 3,
  },
  hipercard: {
    name: 'Hipercard',
    image: 'hipercard',
    startPattern: /^(384100|384140|384160|606282|637095|637568|60(?!11))/,
    codeLength: 3,
  },
  troy: {
    name: 'Troy',
    image: 'troy',
    startPattern: /^9792/,
    codeLength: 3,
  },
} satisfies Record<string, CardBrand>;

const DETECTION_ORDER: readonly CardBrand[] = Object.values(CARD_BRANDS);

export function digitsOf(text: string) {
  return text.replace(/\D/g, '');
}

export function cardOf(number: string) {
  const digits = digitsOf(number);
  const card = DETECTION_ORDER.find((brand) => brand.startPattern.test(digits));
  return card ?? null;
}

function groupsOf(digits: string, card: CardBrand) {
  if (card === CARD_BRANDS.americanExpress) {
    const groups = [
      digits.slice(0, 4),
      digits.slice(4, 10),
      digits.slice(10, 15),
    ];
    return groups.filter((group) => group !== '');
  }
  return digits.match(/\d{1,4}/g) ?? [];
}

export function numberAfter(typed: string) {
  const digits = digitsOf(typed);
  const card = cardOf(digits);
  if (!card) {
    return digits.slice(0, LONGEST_NUMBER);
  }
  const formatted = groupsOf(digits, card).join(' ');
  return formatted.slice(0, LONGEST_NUMBER);
}

function withPaddedMonth(expiry: string) {
  if (/^[2-9]$/.test(expiry)) {
    return `0${expiry}`;
  }
  const isPair = /^\d{2}$/.test(expiry);
  const isPastTwelve = isPair && Number(expiry) > 12;
  if (isPastTwelve) {
    return `0${expiry[0]}/${expiry[1]}`;
  }
  return expiry;
}

function monthAndYearOf(digits: string) {
  if (digits.length < 4) {
    return DATE_SEPARATOR;
  }
  const month = digits.slice(0, 2);
  const year = digits.slice(-2);
  return `${month}${DATE_SEPARATOR}${year}`;
}

export function expiryAfter(typed: string, previous: string) {
  const isTyping = typed.length > previous.length;
  const dense = typed.replaceAll(DATE_SEPARATOR, '/');
  if (/^1[/-]$/.test(dense)) {
    return `01${DATE_SEPARATOR}`;
  }
  const parts = withPaddedMonth(dense).match(/\d{1,2}/g) ?? [];
  if (parts.length > 2) {
    return monthAndYearOf(parts.join(''));
  }
  if (parts.length === 1) {
    const [month] = parts;
    const removesSeparator = !isTyping && dense.includes('/');
    if (removesSeparator) {
      return month;
    }
    if (month.length === 2) {
      return `${month}${DATE_SEPARATOR}`;
    }
  }
  return parts.join(DATE_SEPARATOR);
}

function codeLengthOf(number: string) {
  return cardOf(number)?.codeLength ?? DEFAULT_CODE_LENGTH;
}

export function codeAfter(typed: string, number: string) {
  return digitsOf(typed).slice(0, codeLengthOf(number));
}

export function codeErrorOf(code: string, number: string) {
  const wanted = codeLengthOf(number);
  if (code.length === wanted) {
    return null;
  }
  return `The code has ${wanted} digits`;
}

const ERROR_OPTIONS = {
  errorMessages: {
    emptyCardNumber: 'Enter a card number',
    invalidCardNumber: 'Card number is invalid',
    emptyExpiryDate: 'Enter an expiry date',
    monthOutOfRange: 'Expiry month must be between 01 and 12',
    yearOutOfRange: 'Expiry year cannot be in the past',
    dateOutOfRange: 'Expiry date cannot be in the past',
    invalidExpiryDate: 'Expiry date is invalid',
    emptyCVC: 'Enter a CVC',
    invalidCVC: 'CVC is invalid',
  },
};

function noFurtherError() {
  return '';
}

export function numberErrorOf(number: string) {
  const error = getCardNumberError(number, noFurtherError, ERROR_OPTIONS);
  return error || null;
}

export function expiryErrorOf(expiry: string) {
  const error = getExpiryDateError(expiry, noFurtherError, ERROR_OPTIONS);
  return error || null;
}

type CardMarkProps = {
  card: CardBrand;
  className?: string;
};

export function CardMark({ card, className }: CardMarkProps) {
  return (
    <svg
      role='img'
      aria-label={card.name}
      viewBox='0 0 24 16'
      className={cn(MARK, className)}
    >
      {CARD_IMAGES[card.image]}
    </svg>
  );
}

type CardGlyphProps = {
  card: CardBrand | null;
};

export function CardGlyph({ card }: CardGlyphProps) {
  if (!card) {
    return <CreditCardIcon className='text-muted-foreground size-4' />;
  }
  return <CardMark card={card} />;
}
