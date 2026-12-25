import type { Dispatch, SetStateAction } from 'react';

const DAYS_IN_MONTH = 30;

const DAYS_LEFT = 18;

const FEWEST_SEATS = 6;

const MOST_SEATS = 60;

const DOLLARS = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  useGrouping: false,
});

export type Plan = 'starter' | 'team' | 'studio';

type PlanInfo = {
  label: string;
  hint: string;
  cents: number;
};

export const PLANS: readonly Plan[] = ['starter', 'team', 'studio'];

export const PLAN_INFO: Record<Plan, PlanInfo> = {
  starter: { label: 'Starter', hint: '5 projects, 10 GB', cents: 600 },
  team: { label: 'Team', hint: 'Unlimited projects, 200 GB', cents: 1200 },
  studio: { label: 'Studio', hint: 'Client access, 1 TB', cents: 2200 },
};

export type Order = {
  plan: Plan;
  seats: number;
  isYearly: boolean;
};

export type Standing = 'paid' | 'failed' | 'retrying';

export type Invoice = {
  number: string;
  date: string;
  cents: number;
  standing: Standing;
};

export type Billing = {
  current: Order;
  draft: Order;
  invoices: readonly Invoice[];
  isPaying: boolean;
  spoken: string;
};

export type BillingProps = {
  billing: Billing;
  setBilling: Dispatch<SetStateAction<Billing>>;
};

const FIRST_ORDER: Order = { plan: 'team', seats: 8, isYearly: false };

export const FIRST_BILLING: Billing = {
  current: FIRST_ORDER,
  draft: FIRST_ORDER,
  invoices: [
    {
      number: 'LM-0412',
      date: '1 December',
      cents: 9600,
      standing: 'failed',
    },
    { number: 'LM-0398', date: '1 November', cents: 9600, standing: 'paid' },
    { number: 'LM-0371', date: '1 October', cents: 8400, standing: 'paid' },
    { number: 'LM-0345', date: '1 September', cents: 8400, standing: 'paid' },
  ],
  isPaying: false,
  spoken: '',
};

export function moneyOf(cents: number) {
  return DOLLARS.format(cents / 100);
}

export function seatCentsOf(order: Order) {
  const { cents } = PLAN_INFO[order.plan];
  if (order.isYearly) {
    return Math.trunc((cents * 8) / 10);
  }
  return cents;
}

export function monthCentsOf(order: Order) {
  return seatCentsOf(order) * order.seats;
}

function restOfMonthCentsOf(order: Order) {
  const cents = monthCentsOf(order) * DAYS_LEFT;
  return Math.trunc(cents / DAYS_IN_MONTH);
}

export function isChanged({ current, draft }: Billing) {
  const hasNewPlan = current.plan !== draft.plan;
  const hasNewSeats = current.seats !== draft.seats;
  const hasNewCycle = current.isYearly !== draft.isYearly;
  const hasNewOffer = hasNewPlan || hasNewCycle;
  return hasNewOffer || hasNewSeats;
}

export function changeDraft(billing: Billing, change: Partial<Order>): Billing {
  return { ...billing, draft: { ...billing.draft, ...change } };
}

export function canAddSeat({ draft }: Billing) {
  return draft.seats < MOST_SEATS;
}

export function canRemoveSeat({ draft }: Billing) {
  return draft.seats > FEWEST_SEATS;
}

export function addSeat(billing: Billing) {
  const seats = Math.min(billing.draft.seats + 1, MOST_SEATS);
  return changeDraft(billing, { seats });
}

export function removeSeat(billing: Billing) {
  const seats = Math.max(billing.draft.seats - 1, FEWEST_SEATS);
  return changeDraft(billing, { seats });
}

function firstChargeOf({ current, draft }: Billing) {
  const becomesYearly = draft.isYearly && !current.isYearly;
  if (becomesYearly) {
    return monthCentsOf(draft) * 12;
  }
  return restOfMonthCentsOf(draft);
}

function chargeLabelOf(isYearly: boolean) {
  if (isYearly) {
    return 'New plan, from today';
  }
  return 'New plan, until 1 January';
}

export function linesOf(billing: Billing) {
  return [
    {
      label: chargeLabelOf(billing.draft.isYearly),
      cents: firstChargeOf(billing),
    },
    {
      label: 'Credit for the 18 days already paid',
      cents: -restOfMonthCentsOf(billing.current),
    },
  ];
}

export function dueOf(billing: Billing) {
  const difference =
    firstChargeOf(billing) - restOfMonthCentsOf(billing.current);
  return Math.max(difference, 0);
}

export function payLabelOf(billing: Billing) {
  if (billing.isPaying) {
    return 'Paying';
  }
  const due = dueOf(billing);
  if (due === 0) {
    return 'Change my plan';
  }
  return `Pay ${moneyOf(due)}`;
}

export function pay(billing: Billing): Billing {
  return { ...billing, isPaying: true };
}

function invoicesAfterPaying(billing: Billing) {
  const due = dueOf(billing);
  if (due === 0) {
    return billing.invoices;
  }
  const paid: Invoice = {
    number: `LM-0${412 + billing.invoices.length}`,
    date: 'Today',
    cents: due,
    standing: 'paid',
  };
  return [paid, ...billing.invoices];
}

export function settle(billing: Billing): Billing {
  if (!billing.isPaying) {
    return billing;
  }
  const { plan, seats } = billing.draft;
  return {
    ...billing,
    current: billing.draft,
    invoices: invoicesAfterPaying(billing),
    isPaying: false,
    spoken: `${PLAN_INFO[plan].label} plan, ${seats} seats`,
  };
}

export function discard(billing: Billing): Billing {
  return { ...billing, draft: billing.current };
}

export function unpaidInvoiceOf(billing: Billing) {
  return billing.invoices.find((invoice) => invoice.standing !== 'paid');
}

function moveStanding(billing: Billing, from: Standing, to: Standing): Billing {
  const invoices = billing.invoices.map((invoice) => {
    if (invoice.standing !== from) {
      return invoice;
    }
    return { ...invoice, standing: to };
  });
  return { ...billing, invoices };
}

export function retry(billing: Billing) {
  return moveStanding(billing, 'failed', 'retrying');
}

export function finishRetry(billing: Billing): Billing {
  const paid = moveStanding(billing, 'retrying', 'paid');
  return { ...paid, spoken: 'The December invoice is paid' };
}
