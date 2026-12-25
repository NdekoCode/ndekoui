'use client';

import { useState } from 'react';

import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { BudgetPage } from './budget';
import { useKeptFocus } from './dom';
import { GoalsPage } from './goals';
import { STARTING_LEDGER, type LedgerProps, type Page } from './model';
import { OverviewPage } from './overview';
import { SubscriptionsPage } from './subscriptions';
import { TopBar } from './top-bar';
import { TransactionForm } from './transaction-form';
import { TransactionsPage } from './transactions';

const PAGE_VIEWS: Record<Page, React.ComponentType<LedgerProps>> = {
  Overview: OverviewPage,
  Transactions: TransactionsPage,
  Budget: BudgetPage,
  Subscriptions: SubscriptionsPage,
  Goals: GoalsPage,
};

function landingsOf(before: string | null, now: string | null) {
  const landings: string[] = [];
  if (now !== null) {
    landings.push('main form input');
  }
  if (before !== null) {
    landings.push(`[data-goal='${before}']`);
  }
  return landings;
}

export default function App12() {
  const [ledger, setLedger] = useState(STARTING_LEDGER);
  const keepFocus = useKeptFocus(ledger.openGoal, landingsOf);
  const PageView = PAGE_VIEWS[ledger.page];

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full'>
      <TopBar ledger={ledger} setLedger={setLedger} />
      <main
        tabIndex={-1}
        onClick={keepFocus}
        className='mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 pt-6 pb-12 outline-none'
      >
        <PageView ledger={ledger} setLedger={setLedger} />
        <p className='text-muted-foreground text-xs'>
          Illustrative accounts and amounts.
        </p>
      </main>
      <TransactionForm ledger={ledger} setLedger={setLedger} />
      <LiveRegion message={ledger.spoken} />
    </div>
  );
}
