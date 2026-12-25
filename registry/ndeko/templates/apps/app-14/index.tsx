'use client';

import { useState } from 'react';

import { Badge } from '@/registry/ndeko/ui/badge';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { CustomersPage } from './customers-page';
import { useKeptFocus } from './dom';
import {
  currentOf,
  FIRST_SHOP,
  withDetailClosed,
  type Page,
  type Shop,
  type ShopProps,
  type Stage,
} from './model';
import { BottomNavigation, SideNavigation } from './navigation';
import { OPEN_ROW, OrdersPage } from './orders-page';
import { ProductsPage } from './products-page';

const PAGE_VIEWS: Record<Page, React.ComponentType<ShopProps>> = {
  Orders: OrdersPage,
  Products: ProductsPage,
  Customers: CustomersPage,
};

type Place = {
  order: number | undefined;
  stage: Stage | undefined;
  isDetailShown: boolean;
};

function placeOf(shop: Shop): Place {
  const order = currentOf(shop);
  return {
    order: order?.number,
    stage: order?.stage,
    isDetailShown: shop.isDetailShown,
  };
}

function landingsOf(before: Place, now: Place) {
  const landings: string[] = [];
  const isSameOrder = before.order === now.order;
  const hasMovedOn = isSameOrder && before.stage !== now.stage;
  if (hasMovedOn) {
    landings.push('[data-fulfilment]');
  }
  if (now.isDetailShown) {
    landings.push("[aria-label='Back to the orders']");
  }
  if (before.isDetailShown) {
    landings.push(OPEN_ROW);
  }
  return landings;
}

export default function App14() {
  const [shop, setShop] = useState(FIRST_SHOP);
  const { page, spoken } = shop;
  const PageView = PAGE_VIEWS[page];
  const keepFocus = useKeptFocus(placeOf(shop), landingsOf);

  function closeOnEscape(event: React.KeyboardEvent) {
    if (event.key !== 'Escape') {
      return;
    }
    setShop(withDetailClosed);
    keepFocus();
  }

  return (
    <div
      tabIndex={-1}
      onClick={keepFocus}
      onKeyDown={closeOnEscape}
      className='bg-sidebar text-foreground @container h-dvh min-h-[40rem] w-full overflow-hidden outline-none'
    >
      <div className='flex h-full'>
        <SideNavigation shop={shop} setShop={setShop} />
        <div className='flex min-w-0 flex-1 flex-col @3xl:py-2 @3xl:pe-2'>
          <main
            tabIndex={-1}
            className='bg-background @3xl:hairline-ring @3xl:ring-border flex min-h-0 flex-1 flex-col overflow-hidden outline-none @3xl:rounded-xl'
          >
            <header className='hairline-b border-border flex h-12 shrink-0 items-center gap-2 px-4 @2xl:px-5'>
              <h1 className='text-sm font-medium'>{page}</h1>
              <Badge variant='secondary'>Illustrative data</Badge>
            </header>
            <PageView shop={shop} setShop={setShop} />
          </main>
          <BottomNavigation shop={shop} setShop={setShop} />
        </div>
        <LiveRegion message={spoken} />
      </div>
    </div>
  );
}
