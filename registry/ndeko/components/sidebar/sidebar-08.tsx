'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import {
  LifeBuoyIcon,
  LinkIcon,
  PlusIcon,
  StarIcon,
} from '@/registry/ndeko/lib/icons';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/ndeko/ui/breadcrumb';
import { Button } from '@/registry/ndeko/ui/button';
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
  SidebarTrigger,
} from '@/registry/ndeko/ui/sidebar';

import { BrandRow, DemoFrame, PageButton, RecordList } from './_parts/demo';
import { pageOf, pagesOf, type Page } from './_parts/pages';

const MAIN = ['orders', 'invoices', 'customers', 'reports', 'files'];

const HEADER = 'flex h-12 shrink-0 items-center gap-2 px-3';

const HEADING = 'flex flex-wrap items-end justify-between gap-3 px-5 pt-2 pb-4';

function starClassOf(isStarred: boolean) {
  if (isStarred) {
    return 'text-warning-foreground fill-current';
  }
  return 'text-muted-foreground';
}

function starLabelOf(isStarred: boolean) {
  if (isStarred) {
    return 'Remove this page from favourites';
  }
  return 'Add this page to favourites';
}

function toggled(starred: string[], id: string) {
  if (starred.includes(id)) {
    return starred.filter((starredId) => starredId !== id);
  }
  return [...starred, id];
}

type PageHeaderProps = {
  page: Page;
  isStarred: boolean;
  onStar: () => void;
};

function PageHeader({ page, isStarred, onStar }: PageHeaderProps) {
  return (
    <header className={HEADER}>
      <SidebarTrigger />
      <Breadcrumb>
        <BreadcrumbList className='flex-nowrap'>
          <BreadcrumbItem className='hidden sm:flex'>Halden</BreadcrumbItem>
          <BreadcrumbSeparator className='hidden sm:flex' />
          <BreadcrumbItem>
            <BreadcrumbPage>{page.label}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className='ml-auto flex items-center gap-1'>
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label={starLabelOf(isStarred)}
          aria-pressed={isStarred}
          onClick={onStar}
        >
          <StarIcon className={starClassOf(isStarred)} />
        </Button>
        <Button
          variant='ghost'
          size='icon-sm'
          className='text-muted-foreground'
          aria-label='Copy a link to this page'
          onClick={() => toast.success('Link copied')}
        >
          <LinkIcon />
        </Button>
      </div>
    </header>
  );
}

export default function Sidebar08() {
  const [active, setActive] = useState('invoices');
  const [starred, setStarred] = useState(['invoices']);
  const page = pageOf(active);

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar variant='inset' collapsible='icon' label='Halden navigation'>
          <SidebarHeader>
            <BrandRow name='Halden' />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {pagesOf(MAIN).map((option) => (
                  <PageButton
                    key={option.id}
                    page={option}
                    active={active}
                    onOpen={setActive}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton href='#' tooltip='Help center'>
                  <LifeBuoyIcon />
                  <span className='min-w-0 flex-1 truncate'>Help center</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <PageHeader
            page={page}
            isStarred={starred.includes(page.id)}
            onStar={() => setStarred(toggled(starred, page.id))}
          />
          <div className={HEADING}>
            <div className='flex min-w-0 flex-col gap-1'>
              <h2 className='text-lg leading-tight font-semibold'>
                {page.label}
              </h2>
              <p className='text-muted-foreground text-[13px]'>
                {page.summary}
              </p>
            </div>
            <Button onClick={() => toast('The new entry form would open here')}>
              <PlusIcon />
              New
            </Button>
          </div>
          <div className='min-h-0 flex-1 overflow-y-auto px-5 pb-5'>
            <RecordList records={page.records} />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DemoFrame>
  );
}
