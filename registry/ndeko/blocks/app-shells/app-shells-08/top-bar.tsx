'use client';

import { ChevronsUpDownIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { SidebarTrigger } from '@/registry/ndeko/ui/sidebar';

import { WORKSPACES } from './data';
import {
  changeWorkspace,
  currentOf,
  openPage,
  PAGE_LABELS,
  PAGES,
  workspaceOf,
  type ShellProps,
} from './model';

const SWITCHER =
  'hover:bg-foreground/5 data-popup-open:bg-foreground/5 focus-visible:ring-ring/25 flex h-9 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-1.5 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const TAB =
  'focus-visible:ring-ring/25 relative flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px]';

function tabLookOf(isActive: boolean) {
  if (isActive) {
    return 'bg-foreground/[0.07] text-foreground';
  }
  return 'text-muted-foreground hover:text-foreground';
}

function Switcher({ shell, setShell }: ShellProps) {
  const workspace = workspaceOf(shell.workspaceId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Workspace: ${workspace.name}`}
        className={SWITCHER}
      >
        <CompanyMark seed={workspace.id} size='sm' />
        <span className='min-w-0 truncate text-[13px] font-semibold'>
          {workspace.name}
        </span>
        <ChevronsUpDownIcon className='text-muted-foreground size-3.5 shrink-0' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-64'>
        <DropdownMenuRadioGroup
          value={workspace.id}
          onValueChange={(id: string) =>
            setShell((now) => changeWorkspace(now, id))
          }
        >
          {WORKSPACES.map((choice) => (
            <DropdownMenuRadioItem
              key={choice.id}
              value={choice.id}
              closeOnClick
              className='h-auto py-2'
            >
              <CompanyMark seed={choice.id} size='sm' />
              <span className='flex min-w-0 flex-col'>
                <span className='truncate font-medium'>{choice.name}</span>
                <span className='text-muted-foreground text-xs'>
                  {choice.plan}
                </span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TopBar({ shell, setShell }: ShellProps) {
  return (
    <header className='bg-card hairline-b border-border flex h-14 shrink-0 items-center gap-2 px-3'>
      <SidebarTrigger
        label='Toggle the projects'
        className='hidden @3xl/sidebar:inline-flex'
      />
      <Switcher shell={shell} setShell={setShell} />
      <nav
        aria-label='Pages'
        className='mx-auto hidden items-center gap-1 @3xl/sidebar:flex'
      >
        {PAGES.map((page) => (
          <button
            key={page}
            type='button'
            aria-current={currentOf(page === shell.page)}
            onClick={() => setShell((now) => openPage(now, page))}
            className={cn(TAB, tabLookOf(page === shell.page))}
          >
            {PAGE_LABELS[page]}
          </button>
        ))}
      </nav>
      <Avatar
        seed='June Adeyemi'
        className='ml-auto size-8 @3xl/sidebar:ml-0'
      />
    </header>
  );
}
