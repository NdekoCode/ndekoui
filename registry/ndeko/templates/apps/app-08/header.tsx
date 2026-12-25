'use client';

import {
  CandlestickChartIcon,
  ListIcon,
  ListOrderedIcon,
  PauseIcon,
  PlayIcon,
  ReceiptIcon,
  WalletIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';

import { moneyOf, signedMoneyOf } from './format';
import { moveLookOf } from './looks';
import {
  buyingPowerOf,
  equityOf,
  openGainOf,
  type DeskProps,
  type Pane,
} from './model';

const TAB =
  'flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 rounded-md py-1.5 text-xs font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/25 [&_svg]:size-5';

type PaneTab = {
  pane: Pane;
  label: string;
  Icon: Icon;
};

const PANE_TABS: PaneTab[] = [
  { pane: 'markets', label: 'Markets', Icon: ListIcon },
  { pane: 'chart', label: 'Chart', Icon: CandlestickChartIcon },
  { pane: 'book', label: 'Book', Icon: ListOrderedIcon },
  { pane: 'trade', label: 'Trade', Icon: ReceiptIcon },
  { pane: 'account', label: 'Account', Icon: WalletIcon },
];

function tabLookOf(isActive: boolean) {
  if (isActive) {
    return 'text-primary-ink';
  }
  return 'text-muted-foreground';
}

function runningLabelOf(isRunning: boolean) {
  if (isRunning) {
    return 'Pause prices';
  }
  return 'Resume prices';
}

type FigureProps = {
  label: string;
  value: string;
  look?: string;
  className?: string;
};

function Figure({ label, value, look, className }: FigureProps) {
  return (
    <div className={cn('flex flex-col leading-tight', className)}>
      <dt className='text-muted-foreground text-xs'>{label}</dt>
      <dd className={cn('text-[13px] font-medium tabular-nums', look)}>
        {value}
      </dd>
    </div>
  );
}

export function DeskHeader({ desk, act }: DeskProps) {
  const { isRunning, realized } = desk;
  const gain = openGainOf(desk);

  function toggleRunning() {
    act((current) => ({ ...current, isRunning: !current.isRunning }));
  }

  return (
    <header className='bg-card flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg px-3 py-2 @lg:flex-nowrap'>
      <h1 className='sr-only'>Trading desk</h1>
      <dl className='flex min-w-0 flex-1 basis-[calc(100%-4rem)] items-center gap-5 overflow-hidden @lg:basis-0'>
        <Figure label='Equity' value={moneyOf(equityOf(desk))} />
        <Figure
          label='Open gain'
          value={signedMoneyOf(gain)}
          look={moveLookOf(gain >= 0)}
        />
        <Figure
          label='Closed gain'
          value={signedMoneyOf(realized)}
          look={moveLookOf(realized >= 0)}
          className='hidden @2xl:flex'
        />
        <Figure
          label='Buying power'
          value={moneyOf(buyingPowerOf(desk))}
          className='hidden @2xl:flex'
        />
      </dl>
      <Badge variant='secondary' className='order-last @lg:order-none'>
        Simulated prices
      </Badge>
      <Button
        variant='ghost'
        size='icon'
        aria-label={runningLabelOf(isRunning)}
        onClick={toggleRunning}
      >
        {isRunning && <PauseIcon />}
        {!isRunning && <PlayIcon />}
      </Button>
    </header>
  );
}

export function PaneTabs({ desk, act }: DeskProps) {
  return (
    <nav
      aria-label='Panels'
      className='bg-card flex shrink-0 gap-1 rounded-lg px-1 py-1 @5xl:hidden'
    >
      {PANE_TABS.map(({ pane, label, Icon }) => (
        <button
          key={pane}
          type='button'
          aria-pressed={pane === desk.pane}
          onClick={() => act((current) => ({ ...current, pane }))}
          className={cn(TAB, tabLookOf(pane === desk.pane))}
        >
          <Icon />
          {label}
        </button>
      ))}
    </nav>
  );
}
