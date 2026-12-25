'use client';

import { useState } from 'react';

import {
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from '@/registry/ndeko/lib/icons';
import { Kbd, KbdGroup } from '@/registry/ndeko/ui/kbd';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  useSidebar,
} from '@/registry/ndeko/ui/sidebar';

import { BrandRow, DemoFrame, PageButton, PageView } from './_parts/demo';
import { pageOf, pagesOf } from './_parts/pages';

const MAIN = ['inbox', 'tasks', 'orders', 'customers', 'reports', 'files'];

function foldLabelOf(isOpen: boolean) {
  if (isOpen) {
    return 'Collapse';
  }
  return 'Expand';
}

function FoldButton() {
  const { isOpen, toggle } = useSidebar();
  const label = foldLabelOf(isOpen);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={label}
        aria-expanded={isOpen}
        onClick={toggle}
      >
        {isOpen && <ChevronsLeftIcon />}
        {!isOpen && <ChevronsRightIcon />}
        <span className='min-w-0 flex-1 truncate'>{label}</span>
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>B</Kbd>
        </KbdGroup>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export default function Sidebar02() {
  const [active, setActive] = useState('orders');

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar collapsible='icon' label='Halden navigation'>
          <SidebarHeader>
            <BrandRow name='Halden' />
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
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <FoldButton />
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <PageView page={pageOf(active)} />
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}
