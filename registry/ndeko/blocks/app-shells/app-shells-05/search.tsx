'use client';

import { ChevronLeftIcon, PinIcon } from '@/registry/ndeko/lib/icons';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/registry/ndeko/ui/command';

import { PAGES } from './data';
import { PageIcon } from './glyphs';
import {
  currentPageOf,
  goBack,
  isPinned,
  openPage,
  pathTextOf,
  pinLabelOf,
  setSearching,
  togglePin,
  type ShellProps,
} from './model';

export function Search({ shell, setShell }: ShellProps) {
  const { id: currentId } = currentPageOf(shell);

  function changeOpen(next: boolean) {
    setShell((now) => setSearching(now, next));
  }

  function pinPage() {
    setShell((now) => togglePin(now, currentId));
    changeOpen(false);
  }

  function leavePage() {
    setShell(goBack);
    changeOpen(false);
  }

  return (
    <CommandDialog
      open={shell.isSearching}
      onOpenChange={(next) => changeOpen(next)}
      title='Search the kitchen'
      description='Go to a page or run an action'
    >
      <CommandInput placeholder='Go to a page or run an action' />
      <CommandList>
        <CommandEmpty>
          Nothing matches. Try the name of a dish or a supplier.
        </CommandEmpty>
        <CommandGroup heading='Pages'>
          {PAGES.map((page) => (
            <CommandItem
              key={page.id}
              value={pathTextOf(page)}
              onSelect={() => setShell((now) => openPage(now, page.id))}
            >
              <PageIcon id={page.id} />
              <span className='min-w-0 truncate'>{pathTextOf(page)}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading='Actions'>
          <CommandItem value='Pin or unpin this page' onSelect={pinPage}>
            <PinIcon />
            {pinLabelOf(isPinned(shell))}
          </CommandItem>
          <CommandItem value='Go back to the last page' onSelect={leavePage}>
            <ChevronLeftIcon />
            Go back to the last page
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
