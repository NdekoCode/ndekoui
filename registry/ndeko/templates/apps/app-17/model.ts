import type { Dispatch, SetStateAction } from 'react';

import type { BadgeProps } from '@/registry/ndeko/ui/badge';

import { FIRST_PAYMENTS, FIRST_PAYOUTS, REASONS } from './data';
import { centsOf, moneyOf, plainOf } from './money';

export type Tab = 'Payments' | 'Disputes' | 'Payouts';

export const TABS: readonly Tab[] = ['Payments', 'Disputes', 'Payouts'];

export type Filter = 'All' | 'Paid' | 'Pending' | 'Refunded' | 'Failed';

export const FILTERS: readonly Filter[] = [
  'All',
  'Paid',
  'Pending',
  'Refunded',
  'Failed',
];

type Stage = 'open' | 'sent' | 'accepted';

export type Dispute = {
  reason: string;
  due: string;
  stage: Stage;
  sent: number;
};

export type PaymentEvent = {
  title: string;
  note: string;
  time: string;
};

export type Payment = {
  id: number;
  who: string;
  what: string;
  cents: number;
  refunded: number;
  fee: number;
  state: 'paid' | 'pending' | 'failed';
  method: string;
  time: string;
  dispute: Dispute | null;
  events: readonly PaymentEvent[];
};

export type Payout = {
  id: number;
  day: string;
  cents: number;
  hasArrived: boolean;
};

export type StatusBadge = {
  text: string;
  variant: BadgeProps['variant'];
};

export type Console = {
  payments: readonly Payment[];
  payouts: readonly Payout[];
  available: number;
  tab: Tab;
  selected: number | null;
  hasPicked: boolean;
  proofs: Readonly<Record<number, readonly string[]>>;
  query: string;
  filter: Filter;
  isRefunding: boolean;
  isAccepting: boolean;
  isPayingOut: boolean;
  amount: string;
  reason: string;
  error: string | null;
  spoken: string;
};

export type DeskProps = {
  desk: Console;
  setDesk: Dispatch<SetStateAction<Console>>;
};

export const FIRST_CONSOLE: Console = {
  payments: FIRST_PAYMENTS,
  payouts: FIRST_PAYOUTS,
  available: 136_240,
  tab: 'Payments',
  selected: 4021,
  hasPicked: false,
  proofs: {},
  query: '',
  filter: 'All',
  isRefunding: false,
  isAccepting: false,
  isPayingOut: false,
  amount: '',
  reason: REASONS[0],
  error: null,
  spoken: '',
};

export function leftOf(payment: Payment) {
  return payment.cents - payment.refunded;
}

function isContested(payment: Payment) {
  const stage = payment.dispute?.stage;
  return stage === 'open' || stage === 'sent';
}

export function canRefund(payment: Payment) {
  const isPaid = payment.state === 'paid';
  const hasMoneyLeft = leftOf(payment) > 0;
  const isFree = !isContested(payment);
  return isPaid && hasMoneyLeft && isFree;
}

const STATE_BADGES: Record<Payment['state'], StatusBadge> = {
  paid: { text: 'Paid', variant: 'success' },
  pending: { text: 'Pending', variant: 'info' },
  failed: { text: 'Failed', variant: 'destructive' },
};

export function statusOf(payment: Payment): StatusBadge {
  const stage = payment.dispute?.stage;
  if (stage === 'open') {
    return { text: 'Disputed', variant: 'warning' };
  }
  if (stage === 'sent') {
    return { text: 'In review', variant: 'info' };
  }
  if (leftOf(payment) === 0) {
    return { text: 'Refunded', variant: 'secondary' };
  }
  if (payment.refunded > 0) {
    return { text: 'Part refunded', variant: 'secondary' };
  }
  return STATE_BADGES[payment.state];
}

export function awaitedOf(payment: Payment) {
  if (payment.state === 'pending') {
    return 'Waiting for the bank';
  }
  if (payment.dispute?.stage === 'sent') {
    return 'Decision of the bank';
  }
  return null;
}

function hasText(payment: Payment, wanted: string) {
  const texts = [payment.who, payment.what, String(payment.id)];
  return texts.some((text) => text.toLowerCase().includes(wanted));
}

function isInFilter(payment: Payment, filter: Filter) {
  if (filter === 'All') {
    return true;
  }
  if (filter === 'Refunded') {
    return payment.refunded > 0;
  }
  return statusOf(payment).text === filter;
}

function isListed(desk: Console, payment: Payment) {
  if (desk.tab === 'Disputes') {
    return payment.dispute !== null;
  }
  return isInFilter(payment, desk.filter);
}

export function shownPaymentsOf(desk: Console) {
  const wanted = desk.query.trim().toLowerCase();
  const listed = desk.payments.filter((payment) => isListed(desk, payment));
  return listed.filter((payment) => hasText(payment, wanted));
}

export function currentOf(desk: Console) {
  return desk.payments.find((payment) => payment.id === desk.selected);
}

function totalOf(items: readonly { cents: number }[]) {
  return items.reduce((total, item) => total + item.cents, 0);
}

export function heldOf(desk: Console) {
  const contested = desk.payments.filter(isContested);
  return totalOf(contested);
}

export function onTheWayOf(desk: Console) {
  const moving = desk.payouts.filter((payout) => !payout.hasArrived);
  return totalOf(moving);
}

export function openDisputesOf(desk: Console) {
  const open = desk.payments.filter(
    (payment) => payment.dispute?.stage === 'open'
  );
  return open.length;
}

export function hasDialog(desk: Console) {
  const hasAlert = desk.isAccepting || desk.isPayingOut;
  return desk.isRefunding || hasAlert;
}

export function withTab(desk: Console, tab: Tab): Console {
  const opened = { ...desk, tab, query: '' };
  if (tab === 'Payouts') {
    return { ...opened, selected: null };
  }
  return opened;
}

function withCurrent(
  desk: Console,
  change: (payment: Payment) => Payment
): Console {
  const payments = desk.payments.map((payment) => {
    if (payment.id === desk.selected) {
      return change(payment);
    }
    return payment;
  });
  return { ...desk, payments };
}

function movedBy(desk: Console, step: number): Console {
  const shown = shownPaymentsOf(desk);
  const hasNoRow = shown.length === 0 || desk.tab === 'Payouts';
  if (hasNoRow) {
    return desk;
  }
  const place = shown.findIndex((payment) => payment.id === desk.selected);
  if (place === -1) {
    return { ...desk, selected: shown[0].id };
  }
  const after = Math.max(0, place + step);
  const next = Math.min(after, shown.length - 1);
  return { ...desk, selected: shown[next].id };
}

export function withRefundAsked(desk: Console): Console {
  const payment = currentOf(desk);
  if (!payment || !canRefund(payment)) {
    return desk;
  }
  return {
    ...desk,
    amount: plainOf(leftOf(payment)),
    reason: REASONS[0],
    error: null,
    isRefunding: true,
  };
}

function amountErrorOf(cents: number, left: number, available: number) {
  if (cents === 0) {
    return 'The amount is zero';
  }
  if (cents > left) {
    return `At most ${moneyOf(left)} can go back`;
  }
  if (cents > available) {
    return `The balance only covers ${moneyOf(available)}`;
  }
  return null;
}

export function withRefund(desk: Console): Console {
  const payment = currentOf(desk);
  if (!payment) {
    return desk;
  }
  const cents = centsOf(desk.amount);
  if (cents === null) {
    return { ...desk, error: 'Write an amount such as 25.00' };
  }
  const error = amountErrorOf(cents, leftOf(payment), desk.available);
  if (error) {
    return { ...desk, error };
  }
  const title = `${moneyOf(cents)} refunded`;
  const event = { title, note: desk.reason, time: 'Now' };
  const refunded = withCurrent(desk, (current) => ({
    ...current,
    refunded: current.refunded + cents,
    events: [...current.events, event],
  }));
  return {
    ...refunded,
    available: desk.available - cents,
    error: null,
    isRefunding: false,
    spoken: `${title} to ${payment.who}`,
  };
}

export function proofsOf(desk: Console) {
  if (desk.selected === null) {
    return [];
  }
  return desk.proofs[desk.selected] ?? [];
}

export function withProofToggled(desk: Console, proof: string): Console {
  if (desk.selected === null) {
    return desk;
  }
  const proofs = proofsOf(desk);
  const kept = proofs.filter((candidate) => candidate !== proof);
  const isNew = kept.length === proofs.length;
  if (isNew) {
    kept.push(proof);
  }
  return { ...desk, proofs: { ...desk.proofs, [desk.selected]: kept } };
}

export function documentsOf(count: number) {
  if (count === 1) {
    return '1 document';
  }
  return `${count} documents`;
}

export function withProofsSent(desk: Console): Console {
  const count = proofsOf(desk).length;
  if (count === 0) {
    return desk;
  }
  const event = { title: 'Answer sent', note: documentsOf(count), time: 'Now' };
  const sent = withCurrent(desk, (payment) => {
    if (!payment.dispute) {
      return payment;
    }
    return {
      ...payment,
      dispute: { ...payment.dispute, stage: 'sent', sent: count },
      events: [...payment.events, event],
    };
  });
  return { ...sent, spoken: 'Your answer went to the bank' };
}

export function withDisputeAccepted(desk: Console): Console {
  const event = {
    title: 'Dispute accepted',
    note: 'The customer gets everything back',
    time: 'Now',
  };
  const accepted = withCurrent(desk, (payment) => {
    if (!payment.dispute) {
      return payment;
    }
    return {
      ...payment,
      dispute: { ...payment.dispute, stage: 'accepted' },
      refunded: payment.cents,
      events: [...payment.events, event],
    };
  });
  return { ...accepted, isAccepting: false, spoken: 'Dispute accepted' };
}

export function withPayout(desk: Console): Console {
  const { available, payouts } = desk;
  if (available === 0) {
    return { ...desk, isPayingOut: false };
  }
  const ids = payouts.map((payout) => payout.id);
  const payout = {
    id: Math.max(0, ...ids) + 1,
    day: 'Arrives Thursday',
    cents: available,
    hasArrived: false,
  };
  return {
    ...desk,
    payouts: [payout, ...payouts],
    available: 0,
    isPayingOut: false,
    spoken: `${moneyOf(available)} is on its way`,
  };
}

export function withKey(desk: Console, key: string): Console {
  if (hasDialog(desk)) {
    return desk;
  }
  switch (key.toLowerCase()) {
    case 'j':
      return movedBy(desk, 1);
    case 'k':
      return movedBy(desk, -1);
    case 'r':
      return withRefundAsked(desk);
    default:
      return desk;
  }
}
