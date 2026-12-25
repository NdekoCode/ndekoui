'use client';

import {
  MapPinIcon,
  SearchIcon,
  TimerIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';
import { Segments } from '@/registry/ndeko/ui/segments';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/registry/ndeko/ui/sidebar';

import type { Dock } from './data';
import {
  dockOf,
  holdBike,
  letGo,
  NEEDS,
  selectDock,
  shownDocksOf,
  supplyTextOf,
  type CityProps,
  type Need,
} from './model';

type DockCardProps = {
  dock: Dock;
  isHeld: boolean;
  onHold: () => void;
  onLetGo: () => void;
};

function DockCard({ dock, isHeld, onHold, onLetGo }: DockCardProps) {
  const canHold = dock.bikes > 0;

  return (
    <div className='bg-foreground/[0.04] flex flex-col gap-3 rounded-lg p-3'>
      <div className='min-w-0'>
        <p className='truncate text-sm font-medium'>{dock.name}</p>
        <p className='text-muted-foreground truncate text-xs'>{dock.street}</p>
        <p className='mt-1 text-[13px] tabular-nums'>{supplyTextOf(dock)}</p>
      </div>
      {isHeld && (
        <Button variant='outline' onClick={onLetGo}>
          Let the bike go
        </Button>
      )}
      {!isHeld && (
        <Button disabled={!canHold} onClick={onHold}>
          Hold a bike
        </Button>
      )}
    </div>
  );
}

type HeldNoteProps = {
  dock: Dock;
  onLetGo: () => void;
};

function HeldNote({ dock, onLetGo }: HeldNoteProps) {
  return (
    <div className='bg-primary/10 text-primary-ink flex items-center gap-2 rounded-lg py-1.5 pr-1.5 pl-3 text-xs font-medium transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:translate-y-1 starting:opacity-0'>
      <TimerIcon className='size-4 shrink-0' />
      <span className='min-w-0 flex-1'>
        {`Held at ${dock.name} for 10 minutes`}
      </span>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Let the bike go'
        onClick={onLetGo}
      >
        <XIcon />
      </Button>
    </div>
  );
}

export function DocksSidebar({ city, setCity }: CityProps) {
  const docks = shownDocksOf(city);
  const selected = dockOf(city, city.selected);
  const held = dockOf(city, city.held);
  const isEmpty = docks.length === 0;

  function search(query: string) {
    setCity((now) => ({ ...now, query }));
  }

  function changeNeed(need: Need) {
    setCity((now) => ({ ...now, need }));
  }

  function freeBike() {
    setCity(letGo);
  }

  return (
    <Sidebar variant='floating' label='Docks' width='18rem'>
      <SidebarHeader className='p-3'>
        <p className='text-sm font-semibold'>City bikes</p>
        <div className='relative'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            type='search'
            aria-label='Search a dock'
            placeholder='Search a dock'
            value={city.query}
            onValueChange={search}
            className='pl-8'
          />
        </div>
        <Segments
          label='What you need'
          value={city.need}
          segments={NEEDS}
          onValueChange={changeNeed}
        />
        {selected && (
          <DockCard
            dock={selected}
            isHeld={city.held === selected.id}
            onHold={() => setCity((now) => holdBike(now, selected))}
            onLetGo={freeBike}
          />
        )}
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          {isEmpty && (
            <EmptyState
              title='No dock matches'
              description='Try another name, or show all docks.'
            />
          )}
          <SidebarMenu>
            {docks.map((dock) => (
              <SidebarMenuItem key={dock.id}>
                <SidebarMenuButton
                  isActive={city.selected === dock.id}
                  onClick={() => setCity((now) => selectDock(now, dock.id))}
                >
                  <MapPinIcon />
                  <span className='min-w-0 flex-1 truncate'>{dock.name}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>{dock.bikes}</SidebarMenuBadge>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      {held && (
        <SidebarFooter>
          <HeldNote dock={held} onLetGo={freeBike} />
        </SidebarFooter>
      )}
    </Sidebar>
  );
}
