export type Customer = {
  name: string;
  town: string;
  plan: string;
  orders: number;
  spent: number;
  lastVisit: number;
};

export const CUSTOMERS: Customer[] = [
  {
    name: 'Harbor Row Hotel',
    town: 'Harbor Row',
    plan: 'Weekly',
    orders: 148,
    spent: 9200,
    lastVisit: 1,
  },
  {
    name: 'Pinecrest School',
    town: 'Pinecrest',
    plan: 'Weekly',
    orders: 96,
    spent: 5400,
    lastVisit: 4,
  },
  {
    name: 'Saltmarsh Market',
    town: 'Saltmarsh',
    plan: 'Monthly',
    orders: 40,
    spent: 2100,
    lastVisit: 12,
  },
  {
    name: 'Tove Lindahl',
    town: 'Harbor Row',
    plan: 'None',
    orders: 22,
    spent: 310,
    lastVisit: 2,
  },
  {
    name: 'Mill Bridge Tea Room',
    town: 'Mill Bridge',
    plan: 'Weekly',
    orders: 71,
    spent: 3900,
    lastVisit: 3,
  },
  {
    name: 'Milo Brandt',
    town: 'Pinecrest',
    plan: 'None',
    orders: 4,
    spent: 58,
    lastVisit: 45,
  },
  {
    name: 'Lock House',
    town: 'Mill Bridge',
    plan: 'Monthly',
    orders: 18,
    spent: 940,
    lastVisit: 20,
  },
  {
    name: 'Suri Okafor',
    town: 'Saltmarsh',
    plan: 'None',
    orders: 31,
    spent: 420,
    lastVisit: 6,
  },
  {
    name: 'Orchard Kitchen',
    town: 'Pinecrest',
    plan: 'Monthly',
    orders: 27,
    spent: 1650,
    lastVisit: 9,
  },
  {
    name: 'Station Kiosk',
    town: 'Harbor Row',
    plan: 'Weekly',
    orders: 110,
    spent: 4800,
    lastVisit: 1,
  },
  {
    name: 'Ines Varga',
    town: 'Mill Bridge',
    plan: 'None',
    orders: 2,
    spent: 24,
    lastVisit: 80,
  },
  {
    name: 'Smokehouse',
    town: 'Saltmarsh',
    plan: 'Monthly',
    orders: 15,
    spent: 880,
    lastVisit: 33,
  },
];

export type Field = 'town' | 'plan' | 'orders' | 'spent' | 'lastVisit';

type FieldLook = {
  label: string;
  tests: string[];
  /** The words to choose from. A field of numbers has none. */
  options: string[];
  firstValue: string;
};

const WORD_TESTS = ['is', 'is not'];

const NUMBER_TESTS = ['is over', 'is under'];

export const FIELDS: Record<Field, FieldLook> = {
  town: {
    label: 'Town',
    tests: WORD_TESTS,
    options: ['Harbor Row', 'Mill Bridge', 'Pinecrest', 'Saltmarsh'],
    firstValue: 'Harbor Row',
  },
  plan: {
    label: 'Plan',
    tests: WORD_TESTS,
    options: ['Weekly', 'Monthly', 'None'],
    firstValue: 'Weekly',
  },
  orders: {
    label: 'Orders',
    tests: NUMBER_TESTS,
    options: [],
    firstValue: '20',
  },
  spent: {
    label: 'Spent',
    tests: NUMBER_TESTS,
    options: [],
    firstValue: '1000',
  },
  lastVisit: {
    label: 'Days since visit',
    tests: NUMBER_TESTS,
    options: [],
    firstValue: '30',
  },
};

const FIELD_NAMES = Object.keys(FIELDS) as Field[];

export const FIELD_LABELS = FIELD_NAMES.map((field) => FIELDS[field].label);

export function fieldNamed(label: string) {
  return FIELD_NAMES.find((field) => FIELDS[field].label === label) ?? 'town';
}

export function isNumberField(field: Field) {
  return FIELDS[field].tests === NUMBER_TESTS;
}

export type Rule = {
  field: Field;
  test: string;
  value: string;
};

export function newRuleOf(field: Field): Rule {
  const { tests, firstValue } = FIELDS[field];
  return { field, test: tests[0], value: firstValue };
}

export function isRuleReady(rule: Rule) {
  if (isNumberField(rule.field)) {
    return /^\d+$/.test(rule.value.trim());
  }
  return rule.value !== '';
}

/** A rule still being written lets every customer through. */
export function ruleAccepts(rule: Rule, customer: Customer) {
  if (!isRuleReady(rule)) {
    return true;
  }
  const known = customer[rule.field];
  switch (rule.test) {
    case 'is':
      return known === rule.value;
    case 'is not':
      return known !== rule.value;
    case 'is over':
      return Number(known) > Number(rule.value);
    default:
      return Number(known) < Number(rule.value);
  }
}

export function ruleTextOf(rule: Rule) {
  return `${FIELDS[rule.field].label} ${rule.test} ${rule.value}`;
}
