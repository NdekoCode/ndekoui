'use client';

import { useState } from 'react';

import { ArrowLeftIcon, MapPinIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/registry/ndeko/ui/drawer';

const FRAME =
  'bg-card hairline-ring ring-border relative flex h-80 w-full min-w-0 max-w-md flex-col justify-end overflow-hidden rounded-xl p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const STREETS = 'absolute inset-0 h-full w-full';

const PIN =
  'focus-visible:ring-ring/40 bg-card text-foreground surface-raised absolute flex h-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-1 rounded-full px-2 text-xs font-medium tabular-nums outline-none transition-transform duration-150 focus-visible:ring-[3px] active:scale-[0.97]';

const PIN_ON = 'bg-primary text-primary-foreground';

const ROW =
  'hover:bg-foreground/[0.04] focus-visible:ring-ring/25 flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-[3px]';

const SNAPS = [0.34, 0.6, 0.92];

const STREET_PATHS = [
  'M-10 70 L420 40',
  'M-10 190 L420 230',
  'M90 -10 L130 340',
  'M250 -10 L230 340',
  'M340 -10 L380 340',
];

const DOCKS = [
  {
    name: 'Mill Bridge',
    street: 'Weir Lane 4',
    minutes: 2,
    bikes: 7,
    places: 12,
    pin: { left: '28%', top: '24%' },
  },
  {
    name: 'Old Tannery',
    street: 'Tanner Row 18',
    minutes: 4,
    bikes: 0,
    places: 10,
    pin: { left: '62%', top: '18%' },
  },
  {
    name: 'Harbour Steps',
    street: 'Quay 2',
    minutes: 5,
    bikes: 3,
    places: 16,
    pin: { left: '78%', top: '46%' },
  },
  {
    name: 'Linden Square',
    street: 'Linden Square 1',
    minutes: 7,
    bikes: 11,
    places: 14,
    pin: { left: '40%', top: '52%' },
  },
  {
    name: 'North Baths',
    street: 'Pool Street 33',
    minutes: 9,
    bikes: 1,
    places: 8,
    pin: { left: '16%', top: '64%' },
  },
];

type Dock = (typeof DOCKS)[number];

function bikesTextOf(bikes: number) {
  if (bikes === 0) {
    return 'No bike now';
  }
  return countOf(bikes, 'bike');
}

function toneOf(bikes: number) {
  if (bikes === 0) {
    return 'secondary';
  }
  if (bikes < 3) {
    return 'warning';
  }
  return 'success';
}

function reserveLabelOf(isHeld: boolean) {
  if (isHeld) {
    return 'Release the bike';
  }
  return 'Hold a bike for 10 minutes';
}

function detailTextOf({ name, bikes, places }: Dock, isHeld: boolean) {
  if (isHeld) {
    return `One bike is held for you at ${name}.`;
  }
  const free = countOf(places - bikes, 'free place');
  return `${bikesTextOf(bikes)}, ${free} to leave a bike.`;
}

type DockDetailProps = {
  dock: Dock;
  isHeld: boolean;
  onHold: () => void;
  onLeave: () => void;
};

function DockDetail({ dock, isHeld, onHold, onLeave }: DockDetailProps) {
  return (
    <>
      <DrawerHeader>
        <Button
          variant='ghost'
          size='sm'
          className='-ms-2 w-fit'
          onClick={onLeave}
        >
          <ArrowLeftIcon />
          All docks
        </Button>
        <DrawerTitle>{dock.name}</DrawerTitle>
        <DrawerDescription>
          {`${dock.street}, ${dock.minutes} min on foot`}
        </DrawerDescription>
      </DrawerHeader>
      <DrawerBody className='flex flex-col gap-4'>
        <p aria-live='polite' className='text-[13px]'>
          {detailTextOf(dock, isHeld)}
        </p>
        <Button disabled={dock.bikes === 0} onClick={onHold}>
          {reserveLabelOf(isHeld)}
        </Button>
      </DrawerBody>
    </>
  );
}

function DockList({ onPick }: { onPick: (dock: Dock) => void }) {
  return (
    <>
      <DrawerHeader>
        <DrawerTitle>Docks nearby</DrawerTitle>
        <DrawerDescription>
          Drag the sheet up to see them all.
        </DrawerDescription>
      </DrawerHeader>
      <DrawerBody className='px-3'>
        <ul>
          {DOCKS.map((dock) => (
            <li key={dock.name}>
              <button
                type='button'
                className={ROW}
                onClick={() => onPick(dock)}
              >
                <span className='min-w-0 flex-1'>
                  <span className='block truncate text-[13px] font-medium'>
                    {dock.name}
                  </span>
                  <span className='text-muted-foreground block truncate text-xs'>
                    {dock.street}
                  </span>
                </span>
                <Badge variant={toneOf(dock.bikes)}>
                  {bikesTextOf(dock.bikes)}
                </Badge>
                <span className='text-muted-foreground w-10 text-right text-xs tabular-nums'>
                  {`${dock.minutes} min`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </DrawerBody>
    </>
  );
}

export default function Drawer02() {
  const [isOpen, setIsOpen] = useState(false);
  const [picked, setPicked] = useState<Dock | null>(null);
  const [held, setHeld] = useState<string | null>(null);

  function openDock(dock: Dock) {
    setPicked(dock);
    setIsOpen(true);
  }

  function hold(name: string) {
    if (held === name) {
      setHeld(null);
      return;
    }
    setHeld(name);
  }

  return (
    <div className={FRAME}>
      <svg
        aria-hidden='true'
        viewBox='0 0 400 320'
        preserveAspectRatio='none'
        className={STREETS}
      >
        {STREET_PATHS.map((path) => (
          <path
            key={path}
            d={path}
            fill='none'
            stroke='var(--foreground)'
            strokeOpacity='0.08'
            strokeWidth='14'
          />
        ))}
      </svg>
      {DOCKS.map((dock) => (
        <button
          key={dock.name}
          type='button'
          aria-label={`${dock.name}, ${bikesTextOf(dock.bikes)}`}
          className={cn(PIN, dock.name === held && PIN_ON)}
          style={dock.pin}
          onClick={() => openDock(dock)}
        >
          <MapPinIcon className='size-3.5' />
          {dock.bikes}
        </button>
      ))}
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerTrigger render={<Button className='relative' />}>
          List the docks nearby
        </DrawerTrigger>
        <DrawerContent className='max-w-md' snapPoints={SNAPS} defaultSnap={1}>
          {picked ? (
            <DockDetail
              dock={picked}
              isHeld={picked.name === held}
              onHold={() => hold(picked.name)}
              onLeave={() => setPicked(null)}
            />
          ) : (
            <DockList onPick={setPicked} />
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
