'use client';

import { useState } from 'react';

import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/registry/ndeko/ui/sidebar';

import { AreaRail, AreaTabs } from './area-rail';
import { TEAM } from './data';
import { VIEW_ICONS } from './glyphs';
import {
  AREA_INFO,
  countOf,
  FIRST_DESK,
  openView,
  VIEW_LABELS,
  viewOf,
  type DeskProps,
  type View,
} from './model';
import { RecordsPage } from './records';

type ViewItemProps = DeskProps & {
  view: View;
};

function ViewItem({ view, desk, setDesk }: ViewItemProps) {
  const count = countOf(desk, view);
  const ViewIcon = VIEW_ICONS[view];

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={viewOf(desk) === view}
        onClick={() => setDesk((now) => openView(now, view))}
      >
        <ViewIcon />
        <span className='min-w-0 flex-1 truncate'>{VIEW_LABELS[view]}</span>
      </SidebarMenuButton>
      {count > 0 && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
    </SidebarMenuItem>
  );
}

export default function AppShells04() {
  const [desk, setDesk] = useState(FIRST_DESK);
  const area = AREA_INFO[desk.area];

  return (
    <div className='bg-background text-foreground h-dvh w-full overflow-hidden'>
      <SidebarProvider className='h-full'>
        <AreaRail desk={desk} setDesk={setDesk} />
        <Sidebar label='Views' width='14rem'>
          <SidebarHeader>
            <AreaTabs desk={desk} setDesk={setDesk} />
            <div className='flex flex-col px-2 pt-1.5'>
              <p className='text-sm font-semibold'>{area.label}</p>
              <p className='text-muted-foreground truncate text-xs'>
                {area.hint}
              </p>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {area.views.map((view) => (
                  <ViewItem
                    key={view}
                    view={view}
                    desk={desk}
                    setDesk={setDesk}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <p className='text-muted-foreground px-4 py-3 text-xs'>{TEAM}</p>
        </Sidebar>
        <SidebarInset>
          <RecordsPage desk={desk} setDesk={setDesk} />
        </SidebarInset>
      </SidebarProvider>
      <LiveRegion message={desk.spoken} />
    </div>
  );
}
