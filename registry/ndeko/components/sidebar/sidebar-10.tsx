'use client';

import { useState } from 'react';

import {
  ChevronDownIcon,
  ChevronUpIcon,
  StarIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';
import { Sortable } from '@/registry/ndeko/ui/sortable';

import { BrandRow, DemoFrame, PageView } from './_parts/demo';
import { PAGES, pageOf, type Page } from './_parts/pages';

const FIRST_FAVOURITES = ['orders', 'customers', 'reports'];

const FAVOURITE =
  'focus-visible:ring-ring/25 flex h-7 w-full min-w-0 items-center gap-2 rounded-md px-1 text-left text-[13px] font-medium outline-none focus-visible:ring-[3px] [&_svg]:text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0';

const NO_FAVOURITE =
  'text-muted-foreground bg-foreground/[0.03] rounded-lg px-3 py-4 text-center text-xs text-balance';

function starClassOf(isStarred: boolean) {
  if (isStarred) {
    return 'text-warning-foreground fill-current';
  }
  return 'text-muted-foreground';
}

function starLabelOf(isStarred: boolean) {
  if (isStarred) {
    return 'Remove from favourites';
  }
  return 'Add to favourites';
}

function toggled(favourites: string[], id: string) {
  if (favourites.includes(id)) {
    return favourites.filter((favourite) => favourite !== id);
  }
  return [...favourites, id];
}

function movedTo(favourites: string[], id: string, index: number) {
  const next = favourites.filter((favourite) => favourite !== id);
  next.splice(index, 0, id);
  return next;
}

function idOf(id: string) {
  return id;
}

function labelOf(id: string) {
  return pageOf(id).label;
}

type FavouriteRowProps = {
  page: Page;
  index: number;
  count: number;
  onOpen: () => void;
  onMove: (index: number) => void;
};

function FavouriteRow({
  page,
  index,
  count,
  onOpen,
  onMove,
}: FavouriteRowProps) {
  return (
    <div className='flex items-center gap-1'>
      <div className='min-w-0 flex-1 px-1'>
        <button type='button' className={FAVOURITE} onClick={onOpen}>
          <page.icon />
          <span className='min-w-0 flex-1 truncate'>{page.label}</span>
        </button>
      </div>
      <Button
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground'
        aria-label={`Move ${page.label} up`}
        disabled={index === 0}
        focusableWhenDisabled
        onClick={() => onMove(index - 1)}
      >
        <ChevronUpIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        className='text-muted-foreground'
        aria-label={`Move ${page.label} down`}
        disabled={index === count - 1}
        focusableWhenDisabled
        onClick={() => onMove(index + 1)}
      >
        <ChevronDownIcon />
      </Button>
    </div>
  );
}

type PageRowProps = {
  page: Page;
  isActive: boolean;
  isStarred: boolean;
  onOpen: () => void;
  onStar: () => void;
};

function PageRow({ page, isActive, isStarred, onOpen, onStar }: PageRowProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={isActive} onClick={onOpen}>
        <page.icon />
        <span className='min-w-0 flex-1 truncate'>{page.label}</span>
      </SidebarMenuButton>
      <SidebarMenuAction
        label={`${starLabelOf(isStarred)}: ${page.label}`}
        showsOnHover={!isStarred}
        pressed={isStarred}
        onClick={onStar}
      >
        <StarIcon className={starClassOf(isStarred)} />
      </SidebarMenuAction>
    </SidebarMenuItem>
  );
}

export default function Sidebar10() {
  const [active, setActive] = useState('customers');
  const [favourites, setFavourites] = useState(FIRST_FAVOURITES);
  const [message, setMessage] = useState('');
  const count = favourites.length;
  const hasFavourites = count > 0;

  function moveFavourite(id: string, index: number) {
    const place = index + 1;
    setFavourites(movedTo(favourites, id, index));
    setMessage(`${labelOf(id)} moved to position ${place} of ${count}`);
  }

  return (
    <DemoFrame>
      <SidebarProvider contained breakpoint='compact' className='h-full'>
        <Sidebar label='Halden navigation' width='17rem'>
          <SidebarHeader>
            <BrandRow name='Halden' />
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Favourites</SidebarGroupLabel>
              {hasFavourites && (
                <Sortable
                  items={favourites}
                  onReorder={setFavourites}
                  getKey={idOf}
                  getLabel={labelOf}
                  hasHandle
                  className='gap-1'
                  aria-label='Favourites'
                  renderItem={(id) => (
                    <FavouriteRow
                      page={pageOf(id)}
                      index={favourites.indexOf(id)}
                      count={count}
                      onOpen={() => setActive(id)}
                      onMove={(index) => moveFavourite(id, index)}
                    />
                  )}
                />
              )}
              {!hasFavourites && (
                <p className={NO_FAVOURITE}>
                  Star a page below to keep it at hand
                </p>
              )}
            </SidebarGroup>
            <SidebarGroup>
              <SidebarGroupLabel>All pages</SidebarGroupLabel>
              <SidebarMenu>
                {PAGES.map((page) => (
                  <PageRow
                    key={page.id}
                    page={page}
                    isActive={active === page.id}
                    isStarred={favourites.includes(page.id)}
                    onOpen={() => setActive(page.id)}
                    onStar={() => setFavourites(toggled(favourites, page.id))}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset>
          <PageView page={pageOf(active)} />
        </SidebarInset>
      </SidebarProvider>
      <LiveRegion message={message} />
    </DemoFrame>
  );
}
