'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

import { OWNER_NAME, SHOP_NAME } from './data';
import { PAGE_ICONS } from './glyphs';
import {
  lowCountOf,
  ordersIn,
  PAGES,
  withPage,
  type Page,
  type Shop,
  type ShopProps,
} from './model';

const SIDE_ROW =
  'flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-start text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25 [&_svg]:size-4 [&_svg]:shrink-0';

const BOTTOM_ROW =
  'flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 rounded-md py-1.5 text-xs font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25 [&_svg]:size-5';

function sideLookOf(isActive: boolean) {
  if (isActive) {
    return 'bg-foreground/[0.07] text-foreground';
  }
  return 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground';
}

function bottomLookOf(isActive: boolean) {
  if (isActive) {
    return 'text-primary-ink';
  }
  return 'text-muted-foreground';
}

function currentPageOf(isActive: boolean) {
  if (isActive) {
    return 'page';
  }
  return undefined;
}

function countsOf(shop: Shop): Record<Page, number> {
  return {
    Orders: ordersIn(shop, 'new').length,
    Products: lowCountOf(shop),
    Customers: 0,
  };
}

type PageButtonProps = {
  page: Page;
  isActive: boolean;
  onOpen: () => void;
};

function SideButton({
  page,
  isActive,
  onOpen,
  count,
}: PageButtonProps & { count: number }) {
  const PageIcon = PAGE_ICONS[page];

  return (
    <button
      type='button'
      aria-current={currentPageOf(isActive)}
      onClick={onOpen}
      className={cn(SIDE_ROW, sideLookOf(isActive))}
    >
      <PageIcon />
      <span className='min-w-0 flex-1 truncate'>{page}</span>
      {count > 0 && (
        <span className='text-muted-foreground text-xs tabular-nums'>
          {count}
        </span>
      )}
    </button>
  );
}

function BottomButton({ page, isActive, onOpen }: PageButtonProps) {
  const PageIcon = PAGE_ICONS[page];

  return (
    <button
      type='button'
      aria-current={currentPageOf(isActive)}
      onClick={onOpen}
      className={cn(BOTTOM_ROW, bottomLookOf(isActive))}
    >
      <PageIcon />
      {page}
    </button>
  );
}

export function SideNavigation({ shop, setShop }: ShopProps) {
  const counts = countsOf(shop);

  return (
    <aside
      aria-label='Shop'
      className='hidden w-52 shrink-0 flex-col gap-4 p-3 @3xl:flex'
    >
      <div className='flex h-8 items-center gap-2 px-1.5'>
        <CompanyMark seed={SHOP_NAME} className='size-6 rounded-md' />
        <span className='truncate text-[13px] font-semibold'>{SHOP_NAME}</span>
      </div>
      <nav aria-label='Pages' className='flex flex-col gap-0.5'>
        {PAGES.map((page) => (
          <SideButton
            key={page}
            page={page}
            isActive={page === shop.page}
            onOpen={() => setShop((current) => withPage(current, page))}
            count={counts[page]}
          />
        ))}
      </nav>
      <div className='mt-auto flex items-center gap-2 px-1.5'>
        <Avatar seed={OWNER_NAME} className='size-7' />
        <div className='flex min-w-0 flex-col leading-tight'>
          <span className='truncate text-[13px] font-medium'>{OWNER_NAME}</span>
          <span className='text-muted-foreground truncate text-xs'>
            Shop owner
          </span>
        </div>
      </div>
    </aside>
  );
}

export function BottomNavigation({ shop, setShop }: ShopProps) {
  return (
    <nav
      aria-label='Pages'
      className='bg-card hairline-t border-border flex shrink-0 gap-1 px-2 pt-1 pb-2 @3xl:hidden'
    >
      {PAGES.map((page) => (
        <BottomButton
          key={page}
          page={page}
          isActive={page === shop.page}
          onOpen={() => setShop((current) => withPage(current, page))}
        />
      ))}
    </nav>
  );
}
