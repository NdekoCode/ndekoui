import {
  PEOPLE,
  STARTING_MOVES,
  TOKENS,
  type Move,
  type MoveKind,
  type MoveState,
  type TokenAmount,
} from './data';
import {
  amountOf,
  moneyOf,
  scaled,
  shortAddressOf,
  typedAmountOf,
  UNIT,
  unitsOf,
  worthOf,
} from './format';
import { valuesOf } from './geometry';

const SWAP_FEE_POINTS = 30;

export type Page =
  'home' | 'send' | 'swap' | 'receive' | 'activity' | 'settings';

export type Speed = 'slow' | 'normal' | 'fast';

type SpeedTerms = {
  fee: number;
  wait: string;
};

export const SPEED_TERMS: Record<Speed, SpeedTerms> = {
  slow: { fee: 4, wait: 'about 10 minutes' },
  normal: { fee: 12, wait: 'about 2 minutes' },
  fast: { fee: 35, wait: 'about 15 seconds' },
};

export type Period = '1W' | '1M' | '3M' | '1Y';

const PERIOD_DAYS: Record<Period, number> = {
  '1W': 7,
  '1M': 30,
  '3M': 90,
  '1Y': 365,
};

export type MoveFilter = MoveKind | 'all';

const KIND_LABEL: Record<MoveKind, string> = {
  sent: 'Sent',
  received: 'Received',
  swapped: 'Swapped',
};

const STATE_LABEL: Record<MoveState, string> = {
  pending: 'Confirming',
  done: 'Done',
  failed: 'Failed, money returned',
};

const KIND_SIGN: Record<MoveKind, string> = {
  received: '+',
  sent: '-',
  swapped: '-',
};

export type Wallet = {
  page: Page;
  balances: number[];
  moves: Move[];
  period: Period;
  isHidden: boolean;
  asksFirst: boolean;
  speed: Speed;
  token: number;
  address: string;
  amount: string;
  addressError: string | null;
  amountError: string | null;
  sendStep: 'form' | 'review' | 'sent';
  swapFrom: number;
  swapTo: number;
  swapAmount: string;
  swapError: string | null;
  receiveToken: number;
  moveFilter: MoveFilter;
  spoken: string;
};

export type WalletProps = {
  wallet: Wallet;
  act: (change: (wallet: Wallet) => Wallet) => void;
};

export const FIRST_WALLET: Wallet = {
  page: 'home',
  balances: TOKENS.map((token) => token.starting),
  moves: STARTING_MOVES,
  period: '1M',
  isHidden: false,
  asksFirst: true,
  speed: 'normal',
  token: 0,
  address: '',
  amount: '',
  addressError: null,
  amountError: null,
  sendStep: 'form',
  swapFrom: 1,
  swapTo: 0,
  swapAmount: '250',
  swapError: null,
  receiveToken: 0,
  moveFilter: 'all',
  spoken: '',
};

export function goTo(wallet: Wallet, page: Page): Wallet {
  if (wallet.sendStep === 'sent') {
    return { ...startSending(wallet), page };
  }
  return { ...wallet, page };
}

export function balanceWorthOf(wallet: Wallet, index: number) {
  return worthOf(wallet.balances[index], TOKENS[index].cents);
}

export function totalOf(wallet: Wallet) {
  let total = 0;
  for (const index of TOKENS.keys()) {
    total += balanceWorthOf(wallet, index);
  }
  return total;
}

export function masked(wallet: Wallet, text: string) {
  if (wallet.isHidden) {
    return '••••';
  }
  return text;
}

export function balanceValuesOf(wallet: Wallet) {
  return valuesOf(PERIOD_DAYS[wallet.period], totalOf(wallet));
}

export function periodChangeOf(wallet: Wallet) {
  const [first] = balanceValuesOf(wallet);
  return totalOf(wallet) - Math.round(first);
}

function directionOf(change: number) {
  if (change < 0) {
    return 'Down';
  }
  return 'Up';
}

export function periodTextOf(wallet: Wallet) {
  const change = periodChangeOf(wallet);
  const amount = moneyOf(Math.abs(change));
  const days = PERIOD_DAYS[wallet.period];
  return masked(wallet, `${directionOf(change)} ${amount} over ${days} days`);
}

export function holdingLabelOf(wallet: Wallet, index: number) {
  const amount = amountOf(wallet.balances[index]);
  return masked(wallet, `${amount} ${TOKENS[index].symbol}`);
}

export function startSending(wallet: Wallet): Wallet {
  return {
    ...wallet,
    sendStep: 'form',
    address: '',
    amount: '',
    addressError: null,
    amountError: null,
  };
}

export function sendToken(wallet: Wallet, token: number): Wallet {
  return { ...startSending(wallet), token, page: 'send' };
}

function feeUnitsOf(wallet: Wallet) {
  const { cents } = TOKENS[wallet.token];
  const { fee } = SPEED_TERMS[wallet.speed];
  return Math.ceil((fee * UNIT) / cents);
}

function mostToSendOf(wallet: Wallet) {
  const left = wallet.balances[wallet.token] - feeUnitsOf(wallet);
  return Math.max(left, 0);
}

export function takeAll(wallet: Wallet): Wallet {
  const amount = typedAmountOf(mostToSendOf(wallet));
  return { ...wallet, amount, amountError: null };
}

export function amountWorthOf(wallet: Wallet) {
  const units = unitsOf(wallet.amount);
  return moneyOf(worthOf(units, TOKENS[wallet.token].cents));
}

export function recipientOf(wallet: Wallet) {
  const address = wallet.address.trim();
  const known = PEOPLE.find((person) => person.address === address);
  return known?.name ?? shortAddressOf(address);
}

function addressProblemOf(wallet: Wallet) {
  const address = wallet.address.trim();
  if (address === '') {
    return 'Paste an address or pick someone';
  }
  const isAddress = /^vy1[A-Za-z0-9]{21,}$/.test(address);
  if (!isAddress) {
    return 'A Veyra address starts with vy1 and is longer';
  }
  const isOwn = TOKENS.some((token) => token.address === address);
  if (isOwn) {
    return 'This is your own address';
  }
  return null;
}

function amountProblemOf(wallet: Wallet) {
  const units = unitsOf(wallet.amount);
  if (units === 0) {
    return 'Enter an amount such as 1.5';
  }
  if (units > mostToSendOf(wallet)) {
    return 'This is more than you hold after the fee';
  }
  return null;
}

export function review(wallet: Wallet): Wallet {
  const addressError = addressProblemOf(wallet);
  const amountError = amountProblemOf(wallet);
  const checked: Wallet = { ...wallet, addressError, amountError };
  const hasProblem = addressError !== null || amountError !== null;
  if (hasProblem) {
    return checked;
  }
  if (wallet.asksFirst) {
    return { ...checked, sendStep: 'review' };
  }
  return send(checked);
}

function withUnits(balances: number[], token: number, units: number) {
  const next = [...balances];
  next[token] += units;
  return next;
}

type NewMove = Pick<Move, 'kind' | 'token' | 'units' | 'received' | 'with'>;

function withMove(moves: Move[], move: NewMove): Move[] {
  const ids = moves.map((item) => item.id);
  const id = Math.max(...ids) + 1;
  return [{ ...move, id, when: 'Just now', state: 'pending' }, ...moves];
}

export function send(wallet: Wallet): Wallet {
  const { token } = wallet;
  const units = unitsOf(wallet.amount);
  const cost = units + feeUnitsOf(wallet);
  return {
    ...wallet,
    balances: withUnits(wallet.balances, token, -cost),
    moves: withMove(wallet.moves, {
      kind: 'sent',
      token,
      units,
      with: recipientOf(wallet),
    }),
    sendStep: 'sent',
    spoken: 'Transfer sent, waiting for the network',
  };
}

function isPending(move: Move) {
  return move.state === 'pending';
}

export function pendingCountOf(wallet: Wallet) {
  return wallet.moves.filter(isPending).length;
}

function balancesAfter(wallet: Wallet, received: TokenAmount | undefined) {
  if (!received) {
    return wallet.balances;
  }
  return withUnits(wallet.balances, received.token, received.units);
}

export function settle(wallet: Wallet): Wallet {
  const settling = wallet.moves.filter(isPending).at(-1);
  if (!settling) {
    return wallet;
  }
  const moves = wallet.moves.map((move): Move => {
    if (move === settling) {
      return { ...move, state: 'done' };
    }
    return move;
  });
  return {
    ...wallet,
    moves,
    balances: balancesAfter(wallet, settling.received),
    spoken: `${KIND_LABEL[settling.kind]} confirmed`,
  };
}

function flipped(wallet: Wallet): Wallet {
  return {
    ...wallet,
    swapFrom: wallet.swapTo,
    swapTo: wallet.swapFrom,
    swapError: null,
  };
}

export function pickFrom(wallet: Wallet, token: number): Wallet {
  if (token === wallet.swapTo) {
    return flipped(wallet);
  }
  return { ...wallet, swapFrom: token, swapError: null };
}

export function pickTo(wallet: Wallet, token: number): Wallet {
  if (token === wallet.swapFrom) {
    return flipped(wallet);
  }
  return { ...wallet, swapTo: token, swapError: null };
}

export function flip(wallet: Wallet): Wallet {
  const { gets } = swapQuoteOf(wallet);
  return { ...flipped(wallet), swapAmount: typedAmountOf(gets) };
}

export function swapQuoteOf(wallet: Wallet) {
  const units = unitsOf(wallet.swapAmount);
  const from = TOKENS[wallet.swapFrom];
  const to = TOKENS[wallet.swapTo];
  const cost = worthOf(units, from.cents);
  const share = Math.floor((cost * SWAP_FEE_POINTS) / 10_000);
  const fee = share + SPEED_TERMS[wallet.speed].fee;
  const left = Math.max(cost - fee, 0);
  const one = scaled(from.cents, UNIT, to.cents);
  return {
    gets: scaled(left, UNIT, to.cents),
    rate: `1 ${from.symbol} = ${amountOf(one)} ${to.symbol}`,
    fee: moneyOf(fee),
  };
}

function swapProblemOf(wallet: Wallet) {
  const units = unitsOf(wallet.swapAmount);
  if (units === 0) {
    return 'Enter an amount to swap';
  }
  const held = wallet.balances[wallet.swapFrom];
  if (units > held) {
    const { symbol } = TOKENS[wallet.swapFrom];
    return `You hold ${amountOf(held)} ${symbol}`;
  }
  if (swapQuoteOf(wallet).gets === 0) {
    return 'Too small to cover the fee';
  }
  return null;
}

export function swap(wallet: Wallet): Wallet {
  const swapError = swapProblemOf(wallet);
  if (swapError !== null) {
    return { ...wallet, swapError };
  }
  const { swapFrom, swapTo } = wallet;
  const units = unitsOf(wallet.swapAmount);
  const { gets } = swapQuoteOf(wallet);
  return {
    ...wallet,
    balances: withUnits(wallet.balances, swapFrom, -units),
    moves: withMove(wallet.moves, {
      kind: 'swapped',
      token: swapFrom,
      units,
      received: { token: swapTo, units: gets },
      with: 'Swap',
    }),
    swapAmount: '',
    page: 'activity',
    moveFilter: 'all',
    spoken: 'Swap started, waiting for the network',
  };
}

export function filteredMovesOf(wallet: Wallet) {
  const { moves, moveFilter } = wallet;
  if (moveFilter === 'all') {
    return moves;
  }
  return moves.filter((move) => move.kind === moveFilter);
}

function titleOf(move: Move) {
  if (move.received) {
    const { token, units } = move.received;
    return `Swapped for ${amountOf(units)} ${TOKENS[token].symbol}`;
  }
  if (move.kind === 'received') {
    return `From ${move.with}`;
  }
  return `To ${move.with}`;
}

export function moveWordsOf(wallet: Wallet, move: Move) {
  const { symbol, cents } = TOKENS[move.token];
  const signed = `${KIND_SIGN[move.kind]}${amountOf(move.units)}`;
  const worth = moneyOf(worthOf(move.units, cents));
  return {
    title: titleOf(move),
    line: `${move.when}, ${STATE_LABEL[move.state]}`,
    amount: masked(wallet, `${signed} ${symbol}`),
    worth: masked(wallet, worth),
  };
}
