'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { CallBar } from './call-bar';
import { focusRoom } from './dom';
import { Floor } from './floor';
import {
  FIRST_OFFICE,
  presentTextOf,
  roomOf,
  withCameraToggled,
  withMicToggled,
  withRoomClosed,
  withTick,
} from './model';
import { People } from './people';
import { RoomPanel } from './room-panel';

const TICK_MS = 1_000;

const PANEL =
  'bg-card absolute inset-x-0 bottom-0 z-10 h-[70%] rounded-t-2xl shadow-lg transition-[translate,opacity] duration-200 ease-(--ease-out-strong) starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none @5xl:hairline-ring @5xl:ring-border @5xl:static @5xl:z-0 @5xl:my-3 @5xl:mr-3 @5xl:h-auto @5xl:w-80 @5xl:shrink-0 @5xl:rounded-xl @5xl:shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

type View = 'floor' | 'people';

const VIEWS: readonly Segment<View>[] = [
  { value: 'floor', label: 'Floor' },
  { value: 'people', label: 'People' },
];

function sideLookOf(isPeople: boolean) {
  if (isPeople) {
    return 'flex';
  }
  return 'hidden @3xl:flex';
}

function floorLookOf(isPeople: boolean) {
  if (isPeople) {
    return 'hidden @3xl:flex';
  }
  return 'flex';
}

function panelLookOf(hasPicked: boolean) {
  if (hasPicked) {
    return '';
  }
  return 'hidden @5xl:block';
}

export default function App15() {
  const [office, setOffice] = useState(FIRST_OFFICE);
  const [view, setView] = useState<View>('floor');
  const { selected, hasPicked, spoken } = office;
  const isPeople = view === 'people';

  useEffect(() => {
    const timer = setInterval(() => setOffice(withTick), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  function changeView(next: View) {
    setView(next);
    setOffice(withRoomClosed);
  }

  function closeRoom() {
    if (selected === null) {
      return;
    }
    setOffice(withRoomClosed);
    focusRoom(roomOf(selected).name);
  }

  function actOnKey(event: React.KeyboardEvent<HTMLDivElement>) {
    // NOTE: React also sends up the keys pressed in a menu rendered outside this page.
    const isInside = event.currentTarget.contains(event.target as Node);
    const isCommand = event.ctrlKey || event.metaKey;
    if (!isInside || isCommand) {
      return;
    }
    switch (event.key) {
      case 'm':
      case 'M':
        setOffice(withMicToggled);
        return;
      case 'v':
      case 'V':
        setOffice(withCameraToggled);
        return;
      case 'Escape':
        closeRoom();
    }
  }

  return (
    <div
      tabIndex={-1}
      onKeyDown={actOnKey}
      className='bg-sidebar text-foreground @container h-dvh min-h-[40rem] w-full overflow-hidden outline-none'
    >
      <div className='relative flex h-full'>
        <aside
          aria-label='People'
          className={cn(
            'w-full shrink-0 flex-col gap-3 px-1 pt-3 @3xl:w-64',
            sideLookOf(isPeople)
          )}
        >
          <div className='flex items-center gap-2.5 px-3'>
            <CompanyMark seed='Lantern Office' className='size-7 rounded-md' />
            <div className='min-w-0'>
              <h1 className='truncate text-sm font-semibold'>Lantern Office</h1>
              <p className='text-muted-foreground text-xs tabular-nums'>
                {presentTextOf(office)}
              </p>
            </div>
          </div>
          <People office={office} setOffice={setOffice} />
          <div className='h-28 shrink-0 @3xl:hidden' />
        </aside>
        <main
          className={cn(
            'min-w-0 flex-1 flex-col pb-28 @3xl:pb-0',
            floorLookOf(isPeople)
          )}
        >
          <Floor office={office} setOffice={setOffice} />
          <div className='hidden @3xl:block'>
            <CallBar office={office} setOffice={setOffice} />
          </div>
        </main>
        <div className='absolute inset-x-0 bottom-0 flex flex-col gap-2 @3xl:hidden'>
          <Segments
            label='View'
            value={view}
            segments={VIEWS}
            onValueChange={changeView}
            className='self-center'
          />
          <CallBar office={office} setOffice={setOffice} />
        </div>
        {selected && (
          <aside
            aria-label='Room'
            className={cn(PANEL, panelLookOf(hasPicked))}
          >
            <RoomPanel
              room={roomOf(selected)}
              office={office}
              setOffice={setOffice}
              onClose={closeRoom}
            />
          </aside>
        )}
      </div>
      <LiveRegion message={spoken} />
    </div>
  );
}
