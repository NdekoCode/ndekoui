'use client';

import { Fragment } from 'react';

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PinIcon,
  PinOffIcon,
  SearchIcon,
} from '@/registry/ndeko/lib/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/ndeko/ui/breadcrumb';
import { Button } from '@/registry/ndeko/ui/button';
import { Kbd } from '@/registry/ndeko/ui/kbd';
import { SidebarTrigger } from '@/registry/ndeko/ui/sidebar';

import {
  canGoBack,
  canGoForward,
  currentPageOf,
  goBack,
  goForward,
  isPinned,
  openPage,
  pinLabelOf,
  togglePin,
  toggleSearch,
  trailOf,
  type ShellProps,
} from './model';

const CRUMB =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 cursor-pointer rounded-sm outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const SEARCH =
  'bg-foreground/[0.04] text-muted-foreground hover:bg-foreground/[0.06] focus-visible:ring-ring/25 flex h-8 cursor-pointer items-center gap-2 rounded-full px-2.5 text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px] md:w-52 [&_svg]:size-4';

function Trail({ shell, setShell }: ShellProps) {
  const page = currentPageOf(shell);
  const parents = trailOf(page).slice(0, -1);

  return (
    <Breadcrumb className='min-w-0 flex-1'>
      <BreadcrumbList className='flex-nowrap'>
        {parents.map((parent) => (
          <Fragment key={parent.id}>
            <BreadcrumbItem className='hidden shrink-0 md:inline-flex'>
              <button
                type='button'
                onClick={() => setShell((now) => openPage(now, parent.id))}
                className={CRUMB}
              >
                {parent.label}
              </button>
            </BreadcrumbItem>
            <BreadcrumbSeparator className='hidden md:list-item' />
          </Fragment>
        ))}
        <BreadcrumbItem className='min-w-0'>
          <BreadcrumbPage className='truncate'>{page.label}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function TopBar({ shell, setShell }: ShellProps) {
  const { id } = currentPageOf(shell);
  const isPagePinned = isPinned(shell);

  return (
    <header className='flex h-13 shrink-0 items-center gap-1 px-2.5'>
      <SidebarTrigger label='Toggle the pages' />
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={!canGoBack(shell)}
        aria-label='Go back'
        onClick={() => setShell(goBack)}
      >
        <ChevronLeftIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={!canGoForward(shell)}
        aria-label='Go forward'
        onClick={() => setShell(goForward)}
        className='mr-1'
      >
        <ChevronRightIcon />
      </Button>
      <Trail shell={shell} setShell={setShell} />
      <button
        type='button'
        aria-label='Search the kitchen'
        aria-keyshortcuts='Meta+K Control+K'
        onClick={() => setShell(toggleSearch)}
        className={SEARCH}
      >
        <SearchIcon />
        <span className='hidden flex-1 text-left md:inline'>Search</span>
        <Kbd className='hidden md:inline-flex'>K</Kbd>
      </button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={pinLabelOf(isPagePinned)}
        onClick={() => setShell((now) => togglePin(now, id))}
      >
        {isPagePinned && <PinOffIcon />}
        {!isPagePinned && <PinIcon />}
      </Button>
    </header>
  );
}
