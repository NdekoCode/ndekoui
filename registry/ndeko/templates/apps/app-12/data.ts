import type {
  AccountId,
  Category,
  Goal,
  Subscription,
  Transaction,
} from './model';

export const APP_NAME = 'Hearthledger';

export const OWNER_NAME = 'Nadia Ferrow';

export const TODAY = 23;

export const MONTHS = [
  { name: 'October 2026', short: 'Oct', days: 31 },
  { name: 'November 2026', short: 'Nov', days: 30 },
  { name: 'December 2026', short: 'Dec', days: 31 },
];

export const LAST_MONTH = MONTHS.length - 1;

type Account = {
  id: AccountId;
  name: string;
  note: string;
  // NOTE: in cents, like every amount here.
  opening: number;
};

export const ACCOUNTS: Account[] = [
  {
    id: 'everyday',
    name: 'Everyday',
    note: 'Fernwick Bank, ends 4410',
    opening: 184_230,
  },
  {
    id: 'savings',
    name: 'Savings',
    note: 'Fernwick Bank, ends 0927',
    opening: 612_000,
  },
  {
    id: 'card',
    name: 'Credit card',
    note: 'Tallow Card, ends 7703',
    opening: -21_450,
  },
];

// NOTE: one limit for each category of SPENDING, in the same order.
export const STARTING_LIMITS = [
  52_000, 142_000, 26_000, 14_000, 9_000, 18_000, 7_000,
];

type Entry = [number, number, string, Category, AccountId, number];

const ENTRIES: Entry[] = [
  [0, 1, 'Alder Studio, salary', 'Income', 'everyday', 412_000],
  [0, 2, 'Rent, Quarry Lane', 'Home and bills', 'everyday', -128_000],
  [0, 3, 'Greenbasket Market', 'Groceries', 'card', -8_640],
  [0, 5, 'City tram pass', 'Transport', 'everyday', -6_200],
  [0, 7, 'Lumo Pictures', 'Subscriptions', 'card', -1_299],
  [0, 9, 'Noodle Corner', 'Eating out', 'card', -3_480],
  [0, 10, 'Greenbasket Market', 'Groceries', 'card', -11_215],
  [0, 13, 'Riverside Dental', 'Health', 'everyday', -7_500],
  [0, 15, 'Power and water', 'Home and bills', 'everyday', -9_340],
  [0, 17, 'Greenbasket Market', 'Groceries', 'card', -9_870],
  [0, 19, 'The Paper Lantern', 'Eating out', 'card', -6_720],
  [0, 21, 'Hillside Climbing', 'Fun and gifts', 'card', -4_200],
  [0, 24, 'Card payment', 'Transfer', 'everyday', -45_000],
  [0, 24, 'Card payment', 'Transfer', 'card', 45_000],
  [0, 27, 'Greenbasket Market', 'Groceries', 'card', -10_405],
  [1, 1, 'Alder Studio, salary', 'Income', 'everyday', 412_000],
  [1, 2, 'Rent, Quarry Lane', 'Home and bills', 'everyday', -128_000],
  [1, 4, 'Greenbasket Market', 'Groceries', 'card', -9_930],
  [1, 5, 'City tram pass', 'Transport', 'everyday', -6_200],
  [1, 7, 'Lumo Pictures', 'Subscriptions', 'card', -1_299],
  [1, 8, 'Moss and Rye Bakery', 'Eating out', 'card', -2_160],
  [1, 11, 'Greenbasket Market', 'Groceries', 'card', -12_580],
  [1, 14, 'Winter coat', 'Fun and gifts', 'card', -16_900],
  [1, 15, 'Power and water', 'Home and bills', 'everyday', -10_120],
  [1, 18, 'Greenbasket Market', 'Groceries', 'card', -8_310],
  [1, 20, 'Noodle Corner', 'Eating out', 'card', -4_150],
  [1, 22, 'Pharmacy on Fifth', 'Health', 'card', -2_745],
  [1, 24, 'Card payment', 'Transfer', 'everyday', -52_000],
  [1, 24, 'Card payment', 'Transfer', 'card', 52_000],
  [1, 28, 'Greenbasket Market', 'Groceries', 'card', -11_090],
  [2, 1, 'Alder Studio, salary', 'Income', 'everyday', 412_000],
  [2, 2, 'Rent, Quarry Lane', 'Home and bills', 'everyday', -128_000],
  [2, 2, 'Greenbasket Market', 'Groceries', 'card', -9_460],
  [2, 4, 'Moss and Rye Bakery', 'Eating out', 'card', -1_890],
  [2, 5, 'City tram pass', 'Transport', 'everyday', -6_200],
  [2, 6, 'Ticket to Ostervik', 'Transport', 'card', -8_900],
  [2, 7, 'Lumo Pictures', 'Subscriptions', 'card', -1_299],
  [2, 9, 'Greenbasket Market', 'Groceries', 'card', -13_275],
  [2, 10, 'Tidepool Music', 'Subscriptions', 'card', -1_099],
  [2, 11, 'The Paper Lantern', 'Eating out', 'card', -8_840],
  [2, 12, 'Used lens, sold', 'Income', 'everyday', 14_500],
  [2, 13, 'Gifts, Fennmoor Goods', 'Fun and gifts', 'card', -12_640],
  [2, 15, 'Power and water', 'Home and bills', 'everyday', -11_460],
  [2, 16, 'Greenbasket Market', 'Groceries', 'card', -10_720],
  [2, 17, 'Gym, Hillside', 'Subscriptions', 'card', -3_900],
  [2, 18, 'Noodle Corner', 'Eating out', 'card', -3_975],
  [2, 19, 'Pharmacy on Fifth', 'Health', 'card', -1_830],
  [2, 20, 'Concert, two seats', 'Fun and gifts', 'card', -7_600],
  [2, 21, 'Greenbasket Market', 'Groceries', 'card', -9_185],
  [2, 22, 'Moss and Rye Bakery', 'Eating out', 'card', -2_430],
  [2, 23, 'Corner hardware shop', 'Home and bills', 'card', -2_210],
];

export const STARTING_TRANSACTIONS = ENTRIES.map(
  (entry, index): Transaction => {
    const [month, day, payee, category, account, amount] = entry;
    return { id: index + 1, month, day, payee, category, account, amount };
  }
);

export const STARTING_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'lumo',
    name: 'Lumo Pictures',
    note: 'Films and series',
    day: 7,
    amount: 1_299,
    isActive: true,
  },
  {
    id: 'tidepool',
    name: 'Tidepool Music',
    note: 'Family plan',
    day: 10,
    amount: 1_099,
    isActive: true,
  },
  {
    id: 'lingo',
    name: 'Lingo Garden',
    note: 'Language lessons',
    day: 12,
    amount: 999,
    isActive: false,
  },
  {
    id: 'gym',
    name: 'Gym, Hillside',
    note: 'Monthly pass',
    day: 17,
    amount: 3_900,
    isActive: true,
  },
  {
    id: 'cloud',
    name: 'Loft Storage',
    note: '2 TB of backup',
    day: 26,
    amount: 999,
    isActive: true,
  },
  {
    id: 'paper',
    name: 'The Harbour Post',
    note: 'Weekend edition',
    day: 28,
    amount: 1_450,
    isActive: true,
  },
];

export const STARTING_GOALS: Goal[] = [
  {
    id: 'cushion',
    name: 'Three months of rent',
    due: 'June 2027',
    saved: 291_000,
    target: 384_000,
  },
  {
    id: 'trip',
    name: 'Train trip to the coast',
    due: 'April 2027',
    saved: 62_500,
    target: 140_000,
  },
  {
    id: 'bike',
    name: 'A bike that fits',
    due: 'March 2027',
    saved: 78_000,
    target: 90_000,
  },
];
