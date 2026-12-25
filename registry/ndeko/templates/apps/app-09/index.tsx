'use client';

import { useEffect, useRef, useState } from 'react';

import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { ActivityPage, RecentAside } from './activity';
import { useKeptFocus } from './dom';
import { HomePage } from './home';
import { FIRST_WALLET, pendingCountOf, settle } from './model';
import { BottomBar, Rail } from './navigation';
import { ReceivePage } from './receive';
import { SendPage } from './send';
import { SettingsPage } from './settings';
import { SwapPage } from './swap';

const SETTLE_MS = 3200;

const PAGES = {
  home: HomePage,
  send: SendPage,
  swap: SwapPage,
  receive: ReceivePage,
  activity: ActivityPage,
  settings: SettingsPage,
};

export default function App09() {
  const [wallet, act] = useState(FIRST_WALLET);
  const mainRef = useRef<HTMLElement>(null);
  const keepFocus = useKeptFocus(mainRef);
  const pendingCount = pendingCountOf(wallet);
  const Page = PAGES[wallet.page];

  useEffect(() => {
    if (pendingCount === 0) {
      return;
    }
    const timer = setTimeout(() => act(settle), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [pendingCount]);

  return (
    <div
      tabIndex={-1}
      onClick={keepFocus}
      className='bg-background text-foreground @container h-dvh min-h-[40rem] w-full overflow-hidden outline-none'
    >
      <div className='flex h-full flex-col @3xl:flex-row'>
        <Rail wallet={wallet} act={act} />
        <main
          ref={mainRef}
          tabIndex={-1}
          className='min-h-0 min-w-0 flex-1 overflow-y-auto outline-none'
        >
          <div className='mx-auto flex w-full max-w-xl flex-col gap-4 px-4 py-6'>
            <Page wallet={wallet} act={act} />
            <p className='text-muted-foreground text-center text-xs'>
              Fictional tokens and illustrative prices.
            </p>
          </div>
        </main>
        <RecentAside wallet={wallet} />
        <BottomBar wallet={wallet} act={act} />
        <LiveRegion message={wallet.spoken} />
      </div>
    </div>
  );
}
