import type { Dispatch, SetStateAction } from 'react';

import {
  ACCOUNTS,
  LAST_MONTH,
  MONTHS,
  STARTING_GOALS,
  STARTING_LIMITS,
  STARTING_SUBSCRIPTIONS,
  STARTING_TRANSACTIONS,
  TODAY,
} from './data';
import { centsOf, countLabelOf, moneyOf, signedMoneyOf } from './format';

const LIMIT_STEP = 2_500;

export const PAGES = [
  'Overview',
  'Transactions',
  'Budget',
  'Subscriptions',
  'Goals',
] as const;

export type Page = (typeof PAGES)[number];

export const SPENDING = [
  'Groceries',
  'Home and bills',
  'Eating out',
  'Transport',
  'Health',
  'Fun and gifts',
  'Subscriptions',
] as const;

export const CATEGORIES = [...SPENDING, 'Income', 'Transfer'] as const;

export type Category = (typeof CATEGORIES)[number];

export type AccountId = 'everyday' | 'savings' | 'card';

export type Transaction = {
  id: number;
  month: number;
  day: number;
  payee: string;
  category: Category;
  account: AccountId;
  amount: number;
};

export type Subscription = {
  id: string;
  name: string;
  note: string;
  day: number;
  amount: number;
  isActive: boolean;
};

export type Goal = {
  id: string;
  name: string;
  due: string;
  saved: number;
  target: number;
};

export type Direction = 'out' | 'in';

type Draft = {
  payee: string;
  amount: string;
  direction: Direction;
  category: Category;
  account: AccountId;
  payeeError: string | null;
  amountError: string | null;
};

export type Ledger = {
  page: Page;
  month: number;
  transactions: Transaction[];
  limits: number[];
  subscriptions: Subscription[];
  goals: Goal[];
  query: string;
  categoryFilter: Category | null;
  pointedDay: number | null;
  isAdding: boolean;
  draft: Draft;
  openGoal: string | null;
  goalAmount: string;
  goalError: string | null;
  spoken: string;
};

export type LedgerProps = {
  ledger: Ledger;
  setLedger: Dispatch<SetStateAction<Ledger>>;
};

const EMPTY_DRAFT: Draft = {
  payee: '',
  amount: '',
  direction: 'out',
  category: 'Groceries',
  account: 'everyday',
  payeeError: null,
  amountError: null,
};

export const STARTING_LEDGER: Ledger = {
  page: 'Overview',
  month: LAST_MONTH,
  transactions: STARTING_TRANSACTIONS,
  limits: STARTING_LIMITS,
  subscriptions: STARTING_SUBSCRIPTIONS,
  goals: STARTING_GOALS,
  query: '',
  categoryFilter: null,
  pointedDay: null,
  isAdding: false,
  draft: EMPTY_DRAFT,
  openGoal: null,
  goalAmount: '',
  goalError: null,
  spoken: '',
};

function shareOf(part: number, whole: number) {
  const share = part / Math.max(whole, 1);
  const capped = Math.min(share, 1);
  return Math.max(capped, 0);
}

function totalOf(items: readonly { amount: number }[]) {
  let total = 0;
  for (const item of items) {
    total += item.amount;
  }
  return total;
}

// NOTE: subtracting from zero gives 0 when nothing was spent, where a minus sign would give -0 and read "-$0.00".
function spentIn(transactions: Transaction[]) {
  return 0 - totalOf(transactions);
}

export function goTo(ledger: Ledger, page: Page): Ledger {
  return { ...ledger, page };
}

export function monthOf(ledger: Ledger) {
  return MONTHS[ledger.month];
}

export function hasEarlier(ledger: Ledger) {
  return ledger.month > 0;
}

export function hasLater(ledger: Ledger) {
  return ledger.month < LAST_MONTH;
}

export function stepMonth(ledger: Ledger, step: number): Ledger {
  const month = ledger.month + step;
  if (!MONTHS[month]) {
    return ledger;
  }
  return { ...ledger, month, pointedDay: null };
}

function inMonth(ledger: Ledger) {
  return ledger.transactions.filter(
    (transaction) => transaction.month === ledger.month
  );
}

function balanceOf(ledger: Ledger, account: (typeof ACCOUNTS)[number]) {
  const own = ledger.transactions.filter((transaction) => {
    const isOwn = transaction.account === account.id;
    return isOwn && transaction.month <= ledger.month;
  });
  return account.opening + totalOf(own);
}

export function accountRowsOf(ledger: Ledger) {
  return ACCOUNTS.map((account) => ({
    ...account,
    amount: balanceOf(ledger, account),
  }));
}

export function netWorthOf(ledger: Ledger) {
  return totalOf(accountRowsOf(ledger));
}

export function incomeOf(ledger: Ledger) {
  const received = inMonth(ledger).filter(
    (transaction) => transaction.category === 'Income'
  );
  return totalOf(received);
}

function isSpending(transaction: Transaction) {
  return SPENDING.some((category) => category === transaction.category);
}

export function spentOf(ledger: Ledger) {
  const spending = inMonth(ledger).filter(isSpending);
  return spentIn(spending);
}

function spentOn(ledger: Ledger, category: Category) {
  const own = inMonth(ledger).filter(
    (transaction) => transaction.category === category
  );
  return spentIn(own);
}

function isCurrentMonth(ledger: Ledger) {
  return ledger.month === LAST_MONTH;
}

export function upcomingOf(ledger: Ledger) {
  if (!isCurrentMonth(ledger)) {
    return [];
  }
  return ledger.subscriptions.filter(
    (item) => item.isActive && item.day > TODAY
  );
}

export function upcomingTotalOf(ledger: Ledger) {
  return totalOf(upcomingOf(ledger));
}

export function leftToSpendOf(ledger: Ledger) {
  return incomeOf(ledger) - spentOf(ledger) - upcomingTotalOf(ledger);
}

function spentByDay(ledger: Ledger, day: number) {
  const own = inMonth(ledger).filter((transaction) => transaction.day === day);
  return spentIn(own.filter(isSpending));
}

function daysOf(ledger: Ledger) {
  const { days } = monthOf(ledger);
  return Array.from({ length: days }, (_, index) => index + 1);
}

export type DayBar = {
  day: number;
  height: number;
  isAhead: boolean;
  label: string;
};

export function dayBarsOf(ledger: Ledger): DayBar[] {
  const { short } = monthOf(ledger);
  const isCurrent = isCurrentMonth(ledger);
  const spending = daysOf(ledger).map((day) => ({
    day,
    amount: spentByDay(ledger, day),
  }));
  const amounts = spending.map((item) => item.amount);
  const peak = Math.sqrt(Math.max(1, ...amounts));
  return spending.map(({ day, amount }) => {
    const root = Math.sqrt(Math.max(amount, 0));
    return {
      day,
      height: (root / peak) * 100,
      isAhead: isCurrent && day > TODAY,
      label: `${short} ${day}, ${moneyOf(amount)}`,
    };
  });
}

export function stepDay(ledger: Ledger, step: number): Ledger {
  const from = ledger.pointedDay ?? 0;
  const next = Math.min(from + step, monthOf(ledger).days);
  return { ...ledger, pointedDay: Math.max(next, 1) };
}

export function dayReadingOf(ledger: Ledger) {
  const { short } = monthOf(ledger);
  const day = ledger.pointedDay;
  if (day === null) {
    return `${moneyOf(spentOf(ledger))} spent in ${short}`;
  }
  return `${moneyOf(spentByDay(ledger, day))} on ${short} ${day}`;
}

function leftLabelOf(left: number) {
  const amount = moneyOf(Math.abs(left));
  if (left < 0) {
    return `${amount} over`;
  }
  return `${amount} left`;
}

export function budgetRowsOf(ledger: Ledger) {
  return SPENDING.map((category, index) => {
    const limit = ledger.limits[index];
    const spent = spentOn(ledger, category);
    const left = limit - spent;
    return {
      category,
      spent: moneyOf(spent),
      limit: moneyOf(limit),
      left: leftLabelOf(left),
      share: shareOf(spent, limit),
      isOver: left < 0,
    };
  });
}

export type BudgetRow = ReturnType<typeof budgetRowsOf>[number];

export function changeLimit(
  ledger: Ledger,
  category: Category,
  step: number
): Ledger {
  const place = SPENDING.findIndex((candidate) => candidate === category);
  const next = Math.max(ledger.limits[place] + step * LIMIT_STEP, 0);
  const limits = ledger.limits.map((limit, index) => {
    if (index !== place) {
      return limit;
    }
    return next;
  });
  return { ...ledger, limits, spoken: `${category}, limit ${moneyOf(next)}` };
}

export function plannedOf(ledger: Ledger) {
  return ledger.limits.reduce((total, limit) => total + limit, 0);
}

export function unplannedOf(ledger: Ledger) {
  return incomeOf(ledger) - plannedOf(ledger);
}

export function showCategory(ledger: Ledger, category: Category): Ledger {
  return {
    ...ledger,
    page: 'Transactions',
    query: '',
    categoryFilter: category,
  };
}

export function clearFilters(ledger: Ledger): Ledger {
  return { ...ledger, query: '', categoryFilter: null };
}

function shownTransactionsOf(ledger: Ledger) {
  const { categoryFilter } = ledger;
  const wanted = ledger.query.trim().toLowerCase();
  return inMonth(ledger).filter((transaction) => {
    const isEveryCategory = categoryFilter === null;
    const isCategory = transaction.category === categoryFilter;
    const hasCategory = isEveryCategory || isCategory;
    const payee = transaction.payee.toLowerCase();
    return hasCategory && payee.includes(wanted);
  });
}

function dayLabelOf(ledger: Ledger, day: number) {
  if (isCurrentMonth(ledger) && day === TODAY) {
    return 'Today';
  }
  return `${monthOf(ledger).short} ${day}`;
}

export function dayGroupsOf(ledger: Ledger) {
  const newestFirst = shownTransactionsOf(ledger).reverse();
  const latestDayFirst = daysOf(ledger).reverse();
  const groups = latestDayFirst.map((day) => {
    const transactions = newestFirst.filter((item) => item.day === day);
    return {
      day,
      label: dayLabelOf(ledger, day),
      total: signedMoneyOf(totalOf(transactions)),
      transactions,
    };
  });
  return groups.filter((group) => group.transactions.length > 0);
}

export function shownLabelOf(ledger: Ledger) {
  const shown = shownTransactionsOf(ledger).length;
  return countLabelOf(shown, 'transaction', 'transactions');
}

export function moveToCategory(
  ledger: Ledger,
  moved: Transaction,
  category: Category
): Ledger {
  const transactions = ledger.transactions.map((transaction) => {
    if (transaction.id !== moved.id) {
      return transaction;
    }
    return { ...transaction, category };
  });
  return {
    ...ledger,
    transactions,
    spoken: `${moved.payee} moved to ${category}`,
  };
}

export function startAdding(ledger: Ledger): Ledger {
  return { ...ledger, draft: EMPTY_DRAFT, isAdding: true };
}

export function stopAdding(ledger: Ledger): Ledger {
  return { ...ledger, isAdding: false };
}

export function changeDraft(ledger: Ledger, change: Partial<Draft>): Ledger {
  return { ...ledger, draft: { ...ledger.draft, ...change } };
}

function firstCategoryOf(direction: Direction): Category {
  if (direction === 'in') {
    return 'Income';
  }
  return 'Groceries';
}

export function changeDirection(ledger: Ledger, direction: Direction): Ledger {
  const category = firstCategoryOf(direction);
  return changeDraft(ledger, { direction, category });
}

function signedOf(cents: number, direction: Direction) {
  if (direction === 'in') {
    return cents;
  }
  return -cents;
}

function payeeErrorOf(payee: string) {
  if (payee === '') {
    return 'Say who it was with';
  }
  return null;
}

function amountErrorOf(cents: number | null) {
  if (cents === null) {
    return 'Enter an amount such as 24.50';
  }
  return null;
}

type NewTransaction = Pick<
  Transaction,
  'payee' | 'category' | 'account' | 'amount'
>;

function withTransaction(ledger: Ledger, added: NewTransaction): Ledger {
  const ids = ledger.transactions.map((transaction) => transaction.id);
  const transaction: Transaction = {
    ...added,
    id: Math.max(0, ...ids) + 1,
    month: LAST_MONTH,
    day: TODAY,
  };
  return { ...ledger, transactions: [...ledger.transactions, transaction] };
}

export function saveDraft(ledger: Ledger): Ledger {
  const { category, account, direction } = ledger.draft;
  const payee = ledger.draft.payee.trim();
  const cents = centsOf(ledger.draft.amount);
  if (cents === null || payee === '') {
    return changeDraft(ledger, {
      payeeError: payeeErrorOf(payee),
      amountError: amountErrorOf(cents),
    });
  }
  const amount = signedOf(cents, direction);
  const saved = withTransaction(ledger, { payee, category, account, amount });
  return {
    ...clearFilters(saved),
    month: LAST_MONTH,
    isAdding: false,
    page: 'Transactions',
    spoken: `${payee} added, ${signedMoneyOf(amount)}`,
  };
}

export function removeTransaction(ledger: Ledger, id: number): Ledger {
  const transactions = ledger.transactions.filter(
    (transaction) => transaction.id !== id
  );
  return { ...ledger, transactions, spoken: 'Transaction removed' };
}

export function toggleSubscription(ledger: Ledger, id: string): Ledger {
  const subscriptions = ledger.subscriptions.map((item) => {
    if (item.id !== id) {
      return item;
    }
    return { ...item, isActive: !item.isActive };
  });
  return { ...ledger, subscriptions };
}

export function subscriptionTotalOf(ledger: Ledger) {
  return totalOf(ledger.subscriptions.filter((item) => item.isActive));
}

export function pausedTotalOf(ledger: Ledger) {
  return totalOf(ledger.subscriptions.filter((item) => !item.isActive));
}

function goalLeftLabelOf(left: number) {
  if (left === 0) {
    return 'Reached';
  }
  return `${moneyOf(left)} to go`;
}

export function goalRowsOf(ledger: Ledger) {
  return ledger.goals.map((goal) => {
    const left = Math.max(goal.target - goal.saved, 0);
    return {
      id: goal.id,
      name: goal.name,
      due: goal.due,
      saved: `${moneyOf(goal.saved)} of ${moneyOf(goal.target)}`,
      left: goalLeftLabelOf(left),
      share: shareOf(goal.saved, goal.target),
      isReached: left === 0,
    };
  });
}

export type GoalRow = ReturnType<typeof goalRowsOf>[number];

export function openGoal(ledger: Ledger, id: string): Ledger {
  return { ...ledger, openGoal: id, goalAmount: '', goalError: null };
}

export function closeGoal(ledger: Ledger): Ledger {
  return { ...ledger, openGoal: null };
}

export function freeMoneyOf(ledger: Ledger) {
  const today = { ...ledger, month: LAST_MONTH };
  const everyday = accountRowsOf(today).find((row) => row.id === 'everyday');
  return everyday?.amount ?? 0;
}

export function addToGoal(ledger: Ledger): Ledger {
  const goal = ledger.goals.find((item) => item.id === ledger.openGoal);
  if (!goal) {
    return ledger;
  }
  const cents = centsOf(ledger.goalAmount);
  if (cents === null) {
    return { ...ledger, goalError: 'Enter an amount such as 50' };
  }
  const free = freeMoneyOf(ledger);
  if (cents > free) {
    return {
      ...ledger,
      goalError: `Everyday holds ${moneyOf(free)} right now`,
    };
  }
  const goals = ledger.goals.map((item) => {
    if (item.id !== goal.id) {
      return item;
    }
    return { ...item, saved: item.saved + cents };
  });
  const payee = `Goal, ${goal.name}`;
  const taken = withTransaction(ledger, {
    payee,
    category: 'Transfer',
    account: 'everyday',
    amount: -cents,
  });
  const moved = withTransaction(taken, {
    payee,
    category: 'Transfer',
    account: 'savings',
    amount: cents,
  });
  return {
    ...moved,
    goals,
    openGoal: null,
    spoken: `${moneyOf(cents)} set aside for ${goal.name}`,
  };
}
