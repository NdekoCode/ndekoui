'use client';

import {
  ExchangeIcon,
  HistoryIcon,
  HomeIcon,
  QrCodeIcon,
  SendIcon,
  SettingsIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';

import { WALLET_NAME } from './data';
import { goTo, type Page, type WalletProps } from './model';

const RAIL_ITEM =
  'flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg py-2 text-xs font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25 [&_svg]:size-5';

const BAR_ITEM =
  'flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 rounded-lg py-1.5 text-xs font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25 [&_svg]:size-5';

type PageLink = {
  page: Page;
  label: string;
  Icon: Icon;
};

const PAGE_LINKS: PageLink[] = [
  { page: 'home', label: 'Home', Icon: HomeIcon },
  { page: 'send', label: 'Send', Icon: SendIcon },
  { page: 'swap', label: 'Swap', Icon: ExchangeIcon },
  { page: 'receive', label: 'Receive', Icon: QrCodeIcon },
  { page: 'activity', label: 'Activity', Icon: HistoryIcon },
  { page: 'settings', label: 'Settings', Icon: SettingsIcon },
];

function railLookOf(isActive: boolean) {
  if (isActive) {
    return 'bg-primary/10 text-primary-ink';
  }
  return 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground';
}

function barLookOf(isActive: boolean) {
  if (isActive) {
    return 'text-primary-ink';
  }
  return 'text-muted-foreground';
}

function currentOf(isActive: boolean) {
  if (isActive) {
    return 'page';
  }
  return undefined;
}

type PageButtonsProps = WalletProps & {
  itemClassName: string;
  lookOf: (isActive: boolean) => string;
};

function PageButtons({ wallet, act, itemClassName, lookOf }: PageButtonsProps) {
  return PAGE_LINKS.map(({ page, label, Icon }) => (
    <button
      key={page}
      type='button'
      aria-current={currentOf(page === wallet.page)}
      onClick={() => act((current) => goTo(current, page))}
      className={cn(itemClassName, lookOf(page === wallet.page))}
    >
      <Icon />
      {label}
    </button>
  ));
}

export function Rail({ wallet, act }: WalletProps) {
  return (
    <nav
      aria-label='Pages'
      className='hidden w-20 shrink-0 flex-col items-center gap-1 p-2 @3xl:flex'
    >
      <CompanyMark seed={WALLET_NAME} className='mt-1 mb-4 size-8 rounded-lg' />
      <PageButtons
        wallet={wallet}
        act={act}
        itemClassName={RAIL_ITEM}
        lookOf={railLookOf}
      />
    </nav>
  );
}

export function BottomBar({ wallet, act }: WalletProps) {
  return (
    <nav
      aria-label='Pages'
      className='bg-card hairline-t border-border flex shrink-0 px-1 pt-1 pb-2 @3xl:hidden'
    >
      <PageButtons
        wallet={wallet}
        act={act}
        itemClassName={BAR_ITEM}
        lookOf={barLookOf}
      />
    </nav>
  );
}
