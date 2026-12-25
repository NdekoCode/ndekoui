'use client';

import { MenuIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { useSidebar } from '@/registry/ndeko/ui/sidebar';

import type { Page } from './data';
import { PAGE_ICONS } from './glyphs';
import {
  currentOf,
  leftTodayOf,
  openPage,
  PAGE_LABELS,
  PAGES,
  type ShellProps,
} from './model';

const BAR =
  'bg-card hairline-t border-border flex shrink-0 gap-1 px-2 pt-1 pb-2 @3xl/sidebar:hidden';

const ITEM =
  'focus-visible:ring-ring/25 relative flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 rounded-md py-1.5 text-xs font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-5';

const COUNT =
  'bg-primary text-primary-foreground absolute top-0.5 left-1/2 ml-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums';

function inkOf(isActive: boolean) {
  if (isActive) {
    return 'text-primary-ink';
  }
  return 'text-muted-foreground';
}

type PageItemProps = ShellProps & {
  page: Page;
};

function PageItem({ page, shell, setShell }: PageItemProps) {
  const PageIcon = PAGE_ICONS[page];
  const isActive = shell.page === page;
  const left = leftTodayOf(shell);
  const isToday = page === 'today';
  const showsCount = isToday && left > 0;

  return (
    <button
      type='button'
      aria-current={currentOf(isActive)}
      onClick={() => setShell((now) => openPage(now, page))}
      className={cn(ITEM, inkOf(isActive))}
    >
      <PageIcon />
      {PAGE_LABELS[page]}
      {showsCount && <span className={COUNT}>{left}</span>}
    </button>
  );
}

export function BottomBar(props: ShellProps) {
  const { openSheet } = useSidebar();

  return (
    <nav aria-label='Pages' className={BAR}>
      {PAGES.map((page) => (
        <PageItem key={page} page={page} {...props} />
      ))}
      <button
        type='button'
        aria-label='Open the projects of this workspace'
        onClick={openSheet}
        className={cn(ITEM, inkOf(false))}
      >
        <MenuIcon />
        More
      </button>
    </nav>
  );
}
