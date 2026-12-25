'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments } from '@/registry/ndeko/ui/segments';

import { Balance } from './balance';
import { Detail } from './detail';
import { AcceptDialog, PayoutDialog, RefundDialog } from './dialogs';
import { focusPayment } from './dom';
import { PaymentList, PayoutList } from './lists';
import {
  currentOf,
  FIRST_CONSOLE,
  hasDialog,
  openDisputesOf,
  TABS,
  withKey,
  withTab,
  type Tab,
} from './model';

const PANEL =
  'bg-card absolute inset-0 z-10 transition-[translate,opacity] duration-200 ease-(--ease-out-strong) starting:translate-x-4 starting:opacity-0 motion-reduce:transition-none @5xl:hairline-ring @5xl:ring-border @5xl:static @5xl:z-0 @5xl:w-88 @5xl:shrink-0 @5xl:rounded-xl @5xl:shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

function panelLookOf(hasPicked: boolean) {
  if (hasPicked) {
    return '';
  }
  return 'hidden @5xl:block';
}

function tabLabelOf(tab: Tab, openDisputes: number) {
  const hasCount = tab === 'Disputes' && openDisputes > 0;
  if (hasCount) {
    return `${tab} ${openDisputes}`;
  }
  return tab;
}

export default function App17() {
  const [desk, setDesk] = useState(FIRST_CONSOLE);
  const { tab, selected, hasPicked, spoken } = desk;
  const payment = currentOf(desk);
  const openDisputes = openDisputesOf(desk);
  const isPayouts = tab === 'Payouts';
  const segments = TABS.map((candidate) => ({
    value: candidate,
    label: tabLabelOf(candidate, openDisputes),
  }));

  function changeTab(next: Tab) {
    setDesk((current) => withTab(current, next));
  }

  function closePayment() {
    if (selected === null || hasDialog(desk)) {
      return;
    }
    setDesk((current) => ({ ...current, selected: null }));
    focusPayment(selected);
  }

  function actOnKey(event: React.KeyboardEvent<HTMLDivElement>) {
    // NOTE: React also sends up the keys pressed in a menu or a dialog rendered outside this page.
    const isInside = event.currentTarget.contains(event.target as Node);
    const isCommand = event.ctrlKey || event.metaKey;
    if (!isInside || isCommand) {
      return;
    }
    if (event.key === 'Escape') {
      closePayment();
      return;
    }
    const { key } = event;
    if (key.toLowerCase() === 'r') {
      // NOTE: the refund dialog focuses its amount, which must not receive this letter.
      event.preventDefault();
    }
    setDesk((current) => withKey(current, key));
  }

  return (
    <div
      tabIndex={-1}
      onKeyDown={actOnKey}
      className='bg-sidebar text-foreground @container relative flex h-dvh min-h-[40rem] w-full flex-col gap-3 overflow-hidden p-3 outline-none @3xl:p-4'
    >
      <header className='flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2'>
        <CompanyMark seed='Alder Supply' className='size-7 rounded-md' />
        <h1 className='text-sm font-semibold'>Alder Supply</h1>
        <Segments
          label='Section'
          value={tab}
          segments={segments}
          onValueChange={changeTab}
          className='max-@lg:w-full'
        />
        <p className='text-muted-foreground ml-auto hidden text-xs @4xl:block'>
          J and K to move, R to refund
        </p>
      </header>
      <Balance desk={desk} setDesk={setDesk} />
      <div className='flex min-h-0 flex-1 gap-3'>
        <main className='bg-card hairline-ring ring-border flex min-h-0 min-w-0 flex-1 flex-col rounded-xl p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)]'>
          {isPayouts && <PayoutList payouts={desk.payouts} />}
          {!isPayouts && <PaymentList desk={desk} setDesk={setDesk} />}
        </main>
        {payment && (
          <aside
            aria-label='Payment'
            className={cn(PANEL, panelLookOf(hasPicked))}
          >
            <Detail
              payment={payment}
              desk={desk}
              setDesk={setDesk}
              onClose={closePayment}
            />
          </aside>
        )}
      </div>
      <RefundDialog desk={desk} setDesk={setDesk} />
      <AcceptDialog desk={desk} setDesk={setDesk} />
      <PayoutDialog desk={desk} setDesk={setDesk} />
      <LiveRegion message={spoken} />
    </div>
  );
}
