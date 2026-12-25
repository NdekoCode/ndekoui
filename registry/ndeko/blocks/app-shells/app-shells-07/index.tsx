'use client';

import { useState } from 'react';

import { MaximizeIcon, MinusIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { SidebarProvider, SidebarTrigger } from '@/registry/ndeko/ui/sidebar';

import { CityMap } from './city-map';
import { DocksSidebar } from './docks';
import {
  FIRST_CITY,
  isClosest,
  isWidest,
  seeAll,
  zoomIn,
  zoomOut,
  type CityProps,
} from './model';

const TOOLS =
  'bg-card hairline-ring ring-border pointer-events-auto flex items-center gap-0.5 rounded-full p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

function MapTools({ city, setCity }: CityProps) {
  return (
    <div role='group' aria-label='Map view' className={TOOLS}>
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={isWidest(city.camera)}
        aria-label='Zoom out'
        onClick={() => setCity(zoomOut)}
      >
        <MinusIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        disabled={isClosest(city.camera)}
        aria-label='Zoom in'
        onClick={() => setCity(zoomIn)}
      >
        <PlusIcon />
      </Button>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label='Show the whole city'
        onClick={() => setCity(seeAll)}
      >
        <MaximizeIcon />
      </Button>
    </div>
  );
}

export default function AppShells07() {
  const [city, setCity] = useState(FIRST_CITY);

  return (
    <div className='bg-background text-foreground h-dvh w-full overflow-hidden'>
      <SidebarProvider className='h-full'>
        <CityMap city={city} setCity={setCity} />
        <DocksSidebar city={city} setCity={setCity} />
        <div className='pointer-events-none relative flex min-w-0 flex-1 items-start justify-between gap-2 p-2'>
          <div className={TOOLS}>
            <SidebarTrigger label='Toggle the docks' />
          </div>
          <MapTools city={city} setCity={setCity} />
        </div>
      </SidebarProvider>
      <LiveRegion message={city.spoken} />
    </div>
  );
}
