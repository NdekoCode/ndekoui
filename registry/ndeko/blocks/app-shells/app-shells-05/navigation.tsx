'use client';

import { PinIcon, PinOffIcon, StoreIcon } from '@/registry/ndeko/lib/icons';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/registry/ndeko/ui/sidebar';

import { SHOP, type Page } from './data';
import { PageIcon } from './glyphs';
import {
  childrenOf,
  currentPageOf,
  isInside,
  openPage,
  pageOf,
  ROOT_PAGES,
  togglePin,
  type ShellProps,
} from './model';

const MARK =
  'bg-primary text-primary-foreground flex size-7 shrink-0 items-center justify-center rounded-md [&_svg]:size-4';

type PinnedItemProps = {
  id: string;
  setShell: ShellProps['setShell'];
};

function PinnedItem({ id, setShell }: PinnedItemProps) {
  const { label } = pageOf(id);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton onClick={() => setShell((now) => openPage(now, id))}>
        <PinIcon />
        <span className='min-w-0 flex-1 truncate'>{label}</span>
      </SidebarMenuButton>
      <SidebarMenuAction
        label={`Unpin ${label}`}
        showsOnHover
        onClick={() => setShell((now) => togglePin(now, id))}
      >
        <PinOffIcon />
      </SidebarMenuAction>
    </SidebarMenuItem>
  );
}

type RootItemProps = ShellProps & {
  page: Page;
};

function RootItem({ page, shell, setShell }: RootItemProps) {
  const children = childrenOf(page.id);
  const hasChildren = children.length > 0;
  const isUnfolded = hasChildren && isInside(shell, page.id);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={currentPageOf(shell).id === page.id}
        onClick={() => setShell((now) => openPage(now, page.id))}
      >
        <PageIcon id={page.id} />
        <span className='min-w-0 flex-1 truncate'>{page.label}</span>
      </SidebarMenuButton>
      {isUnfolded && (
        <SidebarMenuSub>
          {children.map((child) => (
            <SidebarMenuSubItem key={child.id}>
              <SidebarMenuSubButton
                isActive={isInside(shell, child.id)}
                onClick={() => setShell((now) => openPage(now, child.id))}
              >
                <span className='min-w-0 flex-1 truncate'>{child.label}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  );
}

export function Navigation({ shell, setShell }: ShellProps) {
  const hasPinned = shell.pinned.length > 0;

  return (
    <Sidebar variant='inset' label='Pages'>
      <SidebarHeader>
        <div className='flex h-9 items-center gap-2 px-1'>
          <span aria-hidden='true' className={MARK}>
            <StoreIcon />
          </span>
          <span className='min-w-0 truncate text-sm font-semibold'>{SHOP}</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {hasPinned && (
          <SidebarGroup>
            <SidebarGroupLabel>Pinned</SidebarGroupLabel>
            <SidebarMenu>
              {shell.pinned.map((id) => (
                <PinnedItem key={id} id={id} setShell={setShell} />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        )}
        <SidebarGroup>
          <SidebarGroupLabel>Kitchen</SidebarGroupLabel>
          <SidebarMenu>
            {ROOT_PAGES.map((page) => (
              <RootItem
                key={page.id}
                page={page}
                shell={shell}
                setShell={setShell}
              />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className='flex items-center gap-2 px-1 py-1'>
          <Avatar seed='Ade Bauer' className='size-7' />
          <span className='min-w-0 truncate text-[13px] font-medium'>
            Ade Bauer
          </span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
