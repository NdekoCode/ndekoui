'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  ChevronsUpDownIcon,
  CreditCardIcon,
  LogOutIcon,
  PlusIcon,
  UserIcon,
} from '@/registry/ndeko/lib/icons';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/ndeko/ui/dropdown-menu';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarProvider,
  sidebarMenuButtonVariants,
  useSidebar,
} from '@/registry/ndeko/ui/sidebar';

import { DemoFrame, PageButton, PageView, PersonFace } from './_parts/demo';
import { pageOf, pagesOf } from './_parts/pages';

type Workspace = {
  name: string;
  plan: string;
  pageIds: string[];
};

const WORKSPACES: Workspace[] = [
  {
    name: 'Halden',
    plan: 'Business plan',
    pageIds: ['inbox', 'tasks', 'customers', 'reports'],
  },
  {
    name: 'Harbor Freight Co',
    plan: 'Team plan',
    pageIds: ['orders', 'invoices', 'customers', 'files'],
  },
  {
    name: 'Side projects',
    plan: 'Free plan',
    pageIds: ['tasks', 'calendar', 'files', 'inbox'],
  },
];

const TWO_LINES = 'flex min-w-0 flex-1 flex-col';

const LINE = 'truncate text-[13px] font-medium';

const HINT = 'text-muted-foreground truncate text-xs font-normal';

const TILE = 'size-6 rounded-md';

function workspaceOf(name: string) {
  const found = WORKSPACES.find((workspace) => workspace.name === name);
  return found ?? WORKSPACES[0];
}

function menuSideOf(isNarrow: boolean) {
  if (isNarrow) {
    return 'top';
  }
  return 'right';
}

type WorkspaceMenuProps = {
  workspace: Workspace;
  onChoose: (name: string) => void;
};

function WorkspaceMenu({ workspace, onChoose }: WorkspaceMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={sidebarMenuButtonVariants('lg')}>
        <CompanyMark seed={workspace.name} className={TILE} />
        <span className={TWO_LINES}>
          <span className={LINE}>{workspace.name}</span>
          <span className={HINT}>{workspace.plan}</span>
        </span>
        <ChevronsUpDownIcon className='size-3.5' />
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-60'>
        <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={workspace.name}
          onValueChange={(name: string) => onChoose(name)}
        >
          {WORKSPACES.map((option) => (
            <DropdownMenuRadioItem
              key={option.name}
              value={option.name}
              closeOnClick
            >
              <CompanyMark seed={option.name} className='size-5 rounded-sm' />
              <span className='min-w-0 flex-1 truncate'>{option.name}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => toast('The new workspace form would open here')}
        >
          <PlusIcon />
          New workspace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenuButton() {
  const { isNarrow } = useSidebar();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={sidebarMenuButtonVariants('lg')}>
        <PersonFace name='Naomi Adler' hint='naomi@halden.example' />
        <ChevronsUpDownIcon className='size-3.5' />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={menuSideOf(isNarrow)}
        align='end'
        className='w-52'
      >
        <DropdownMenuItem onClick={() => toast('Your profile would open here')}>
          <UserIcon />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => toast('Billing would open here')}>
          <CreditCardIcon />
          Billing
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => toast('You would be signed out here')}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Sidebar04() {
  const [chosen, setChosen] = useState(WORKSPACES[0].name);
  const [active, setActive] = useState('tasks');
  const workspace = workspaceOf(chosen);

  function choose(name: string) {
    const [firstPage] = workspaceOf(name).pageIds;
    setActive(firstPage);
    setChosen(name);
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar collapsible='icon' label='Workspace navigation'>
          <SidebarHeader>
            <WorkspaceMenu workspace={workspace} onChoose={choose} />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {pagesOf(workspace.pageIds).map((page) => (
                  <PageButton
                    key={`${workspace.name}-${page.id}`}
                    page={page}
                    active={active}
                    onOpen={setActive}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <UserMenuButton />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <PageView page={pageOf(active)}>
            <span className='text-muted-foreground truncate text-xs'>
              {workspace.name}
            </span>
          </PageView>
        </SidebarInset>
      </SidebarProvider>
      <LiveRegion message={workspace.name} />
    </DemoFrame>
  );
}
