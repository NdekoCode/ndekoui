'use client';

import { useState } from 'react';

import { FilterIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
} from '@/registry/ndeko/ui/menubar';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-2xl flex-col gap-1 rounded-2xl p-1';

const SHEET =
  'bg-card hairline-ring ring-border min-h-64 overflow-x-auto rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] focus-visible:ring-ring/25 outline-none focus-visible:ring-[3px]';

const CELL = 'h-10 px-3 text-left text-[13px] whitespace-nowrap';

const HEAD =
  'text-muted-foreground h-9 px-3 text-left text-xs font-medium whitespace-nowrap';

const SORTS = [
  { value: 'due', label: 'Return date' },
  { value: 'name', label: 'Item name' },
  { value: 'fee', label: 'Highest fee' },
];

const LENDINGS = {
  out: { label: 'Out', tone: 'secondary' },
  late: { label: 'Late', tone: 'destructive' },
  back: { label: 'Returned', tone: 'success' },
} as const;

type Lending = keyof typeof LENDINGS;

const STATES: readonly Lending[] = ['out', 'late', 'back'];

type Loan = {
  item: string;
  borrower: string;
  day: number;
  fee: number;
  state: Lending;
};

const LOANS: readonly Loan[] = [
  {
    item: 'Tile cutter',
    borrower: 'Marlo Venn',
    day: 14,
    fee: 18,
    state: 'out',
  },
  {
    item: 'Ladder, 4 m',
    borrower: 'Ines Okafor',
    day: 9,
    fee: 12,
    state: 'late',
  },
  {
    item: 'Pressure washer',
    borrower: 'Tova Brandt',
    day: 21,
    fee: 35,
    state: 'out',
  },
  {
    item: 'Sander',
    borrower: 'Reza Amini',
    day: 3,
    fee: 9,
    state: 'back',
  },
  {
    item: 'Garden drill',
    borrower: 'Ines Okafor',
    day: 17,
    fee: 28,
    state: 'out',
  },
  {
    item: 'Paint sprayer',
    borrower: 'Colm Reyes',
    day: 6,
    fee: 22,
    state: 'late',
  },
];

function rowsOf(sort: string, shown: readonly Lending[]) {
  const rows = LOANS.filter((loan) => shown.includes(loan.state));
  switch (sort) {
    case 'name':
      return rows.sort((one, other) => one.item.localeCompare(other.item));
    case 'fee':
      return rows.sort((one, other) => other.fee - one.fee);
    default:
      return rows.sort((one, other) => one.day - other.day);
  }
}

function toggledOf(shown: readonly Lending[], state: Lending) {
  if (shown.includes(state)) {
    return shown.filter((listed) => listed !== state);
  }
  return [...shown, state];
}

function totalTextOf(rows: readonly Loan[]) {
  let fees = 0;
  for (const loan of rows) {
    fees += loan.fee;
  }
  return `${countOf(rows.length, 'loan')}, $${fees} in fees`;
}

type LoanTableProps = {
  rows: readonly Loan[];
  hasBorrower: boolean;
  hasFee: boolean;
};

function LoanTable({ rows, hasBorrower, hasFee }: LoanTableProps) {
  return (
    <table className='w-full'>
      <thead>
        <tr>
          <th scope='col' className={HEAD}>
            Item
          </th>
          {hasBorrower && (
            <th scope='col' className={HEAD}>
              Borrower
            </th>
          )}
          <th scope='col' className={HEAD}>
            Due
          </th>
          {hasFee && (
            <th scope='col' className={HEAD}>
              Fee
            </th>
          )}
          <th scope='col' className={HEAD}>
            State
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((loan) => (
          <tr
            key={loan.item}
            className='hover:bg-foreground/[0.03] transition-colors duration-150'
          >
            <td className={CELL}>{loan.item}</td>
            {hasBorrower && <td className={CELL}>{loan.borrower}</td>}
            <td className={CELL}>
              <span className='tabular-nums'>{`May ${loan.day}`}</span>
            </td>
            {hasFee && (
              <td className={CELL}>
                <span className='tabular-nums'>{`$${loan.fee}`}</span>
              </td>
            )}
            <td className={CELL}>
              <Badge variant={LENDINGS[loan.state].tone}>
                {LENDINGS[loan.state].label}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function Menubar03() {
  const [sort, setSort] = useState('due');
  const [shown, setShown] = useState(STATES);
  const [hasBorrower, setHasBorrower] = useState(true);
  const [hasFee, setHasFee] = useState(true);
  const rows = rowsOf(sort, shown);

  return (
    <div className={FRAME}>
      <Menubar
        label='Loans table'
        className='bg-transparent shadow-none ring-0'
      >
        <MenubarMenu value='show' label='Show'>
          {STATES.map((state) => (
            <MenubarCheckboxItem
              key={state}
              checked={shown.includes(state)}
              onCheckedChange={() => setShown(toggledOf(shown, state))}
            >
              {LENDINGS[state].label}
            </MenubarCheckboxItem>
          ))}
          <MenubarSeparator />
          <MenubarItem onClick={() => setShown(['late'])}>
            Only late loans
          </MenubarItem>
          <MenubarItem onClick={() => setShown(STATES)}>Every loan</MenubarItem>
        </MenubarMenu>
        <MenubarMenu value='sort' label='Sort'>
          <MenubarRadioGroup value={sort} onValueChange={setSort}>
            {SORTS.map(({ value, label }) => (
              <MenubarRadioItem key={value} value={value}>
                {label}
              </MenubarRadioItem>
            ))}
          </MenubarRadioGroup>
        </MenubarMenu>
        <MenubarMenu value='columns' label='Columns'>
          <MenubarCheckboxItem
            checked={hasBorrower}
            onCheckedChange={setHasBorrower}
          >
            Borrower
          </MenubarCheckboxItem>
          <MenubarCheckboxItem checked={hasFee} onCheckedChange={setHasFee}>
            Fee
          </MenubarCheckboxItem>
        </MenubarMenu>
      </Menubar>
      <div role='group' tabIndex={0} aria-label='Loans' className={SHEET}>
        {rows.length === 0 ? (
          <EmptyState
            title='No loan to show'
            description='Every state is hidden in the Show menu.'
            icon={<FilterIcon />}
          >
            <Button variant='outline' onClick={() => setShown(STATES)}>
              Show every loan
            </Button>
          </EmptyState>
        ) : (
          <LoanTable rows={rows} hasBorrower={hasBorrower} hasFee={hasFee} />
        )}
      </div>
      <p
        aria-live='polite'
        className='text-muted-foreground px-3 py-1.5 text-xs tabular-nums'
      >
        {totalTextOf(rows)}
      </p>
    </div>
  );
}
