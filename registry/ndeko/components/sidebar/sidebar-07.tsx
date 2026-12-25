'use client';

import { useState } from 'react';

import { SearchIcon } from '@/registry/ndeko/lib/icons';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';
import { Kbd, KbdGroup } from '@/registry/ndeko/ui/kbd';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';

import { BrandRow, DemoFrame, PageButton, PageView } from './_parts/demo';
import { PAGES, pageOf, pagesOf } from './_parts/pages';

const MAIN = ['inbox', 'tasks', 'calendar', 'orders', 'customers'];

const SEARCH_BUTTON =
  'bg-foreground/[0.04] text-muted-foreground hover:bg-foreground/[0.07] focus-visible:ring-ring/25 flex h-8 w-full items-center gap-2 rounded-md px-2 text-[13px] outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const MAX_RECENT = 3;

function withRecent(recent: string[], id: string) {
  if (MAIN.includes(id)) {
    return recent;
  }
  const others = recent.filter((recentId) => recentId !== id);
  const next = [id, ...others];
  return next.slice(0, MAX_RECENT);
}

function isSearchShortcut(event: React.KeyboardEvent) {
  const isKey = event.key.toLowerCase() === 'k';
  const hasCommand = event.metaKey || event.ctrlKey;
  return isKey && hasCommand;
}

export default function Sidebar07() {
  const [active, setActive] = useState('calendar');
  const [isSearching, setIsSearching] = useState(false);
  const [recent, setRecent] = useState(['reports', 'files']);

  function openPage(id: string) {
    setRecent(withRecent(recent, id));
    setActive(id);
    setIsSearching(false);
  }

  function followShortcut(event: React.KeyboardEvent) {
    if (!isSearchShortcut(event)) {
      return;
    }
    event.preventDefault();
    setIsSearching(true);
  }

  return (
    <DemoFrame>
      <div className='bg-foreground/[0.03] h-full' onKeyDown={followShortcut}>
        <SidebarProvider contained breakpoint='compact' className='h-full'>
          <Sidebar variant='floating' label='Halden navigation'>
            <SidebarHeader>
              <BrandRow name='Halden' />
              <button
                type='button'
                className={SEARCH_BUTTON}
                aria-haspopup='dialog'
                onClick={() => setIsSearching(true)}
              >
                <SearchIcon className='size-4 shrink-0' />
                <span className='min-w-0 flex-1 truncate text-left'>
                  Search
                </span>
                <KbdGroup>
                  <Kbd>Ctrl</Kbd>
                  <Kbd>K</Kbd>
                </KbdGroup>
              </button>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarMenu>
                  {pagesOf(MAIN).map((page) => (
                    <PageButton
                      key={page.id}
                      page={page}
                      active={active}
                      onOpen={setActive}
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroup>
              <SidebarGroup>
                <SidebarGroupLabel>Found lately</SidebarGroupLabel>
                <SidebarMenu>
                  {pagesOf(recent).map((page) => (
                    <PageButton
                      key={page.id}
                      page={page}
                      active={active}
                      onOpen={setActive}
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <SidebarInset className='bg-transparent'>
            <PageView page={pageOf(active)} />
          </SidebarInset>
        </SidebarProvider>
      </div>
      <CommandDialog
        open={isSearching}
        onOpenChange={(next) => setIsSearching(next)}
        title='Search Halden'
        description='Find a page and open it.'
      >
        <CommandInput placeholder='Search pages' aria-label='Search pages' />
        <CommandList>
          <CommandEmpty>No page has that name</CommandEmpty>
          <CommandGroup heading='Pages'>
            {PAGES.map((page) => (
              <CommandItem
                key={page.id}
                value={page.label}
                onSelect={() => openPage(page.id)}
              >
                <page.icon />
                {page.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </DemoFrame>
  );
}
