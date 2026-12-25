'use client';

import { useEffect, useState } from 'react';

import { PauseIcon, PlayIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { CompanyMark } from '@/registry/ndeko/ui/company-mark';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { Alerts } from './alerts';
import { SITE_NAME } from './data';
import { Detail } from './detail';
import { useKeptFocus } from './dom';
import { FleetList } from './fleet-list';
import { Missions } from './missions';
import {
  FIRST_FLEET,
  isMoving,
  selectedOf,
  waitingMissionsOf,
  withEscape,
  withTick,
  type Fleet,
  type FleetProps,
  type Panel,
} from './model';
import { SiteMap } from './site-map';

const TICK_MS = 500;

const LIST_SIDE =
  'bg-card min-h-0 flex-1 flex-col gap-3 rounded-t-xl p-3 @5xl:hairline-ring @5xl:ring-border @5xl:absolute @5xl:inset-y-3 @5xl:start-3 @5xl:w-80 @5xl:rounded-xl @5xl:shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const DETAIL_SIDE =
  'bg-card min-h-0 flex-1 overflow-y-auto rounded-t-xl @5xl:hairline-ring @5xl:ring-border @5xl:absolute @5xl:end-3 @5xl:top-3 @5xl:max-h-[calc(100%-1.5rem)] @5xl:w-72 @5xl:rounded-xl @5xl:shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const MAP_SIDE =
  'h-[38%] shrink-0 p-2 @5xl:absolute @5xl:inset-y-3 @5xl:start-[21.5rem] @5xl:h-auto';

function listLookOf(isDetailOpen: boolean) {
  if (isDetailOpen) {
    return 'hidden @5xl:flex';
  }
  return 'flex';
}

function mapLookOf(isDetailOpen: boolean) {
  if (isDetailOpen) {
    return '@5xl:end-[19.5rem]';
  }
  return '@5xl:end-3';
}

function counted(label: string, count: number) {
  if (count === 0) {
    return label;
  }
  return `${label} ${count}`;
}

function panelSegmentsOf(fleet: Fleet): Segment<Panel>[] {
  const waiting = waitingMissionsOf(fleet).length;
  const unread = fleet.alerts.filter((alert) => !alert.isRead).length;
  return [
    { value: 'fleet', label: 'Fleet' },
    { value: 'missions', label: counted('Missions', waiting) },
    { value: 'alerts', label: counted('Alerts', unread) },
  ];
}

function runLabelOf(isRunning: boolean) {
  if (isRunning) {
    return 'Pause the simulation';
  }
  return 'Resume the simulation';
}

function TopBar({ fleet, setFleet }: FleetProps) {
  const { isRunning, vehicles } = fleet;
  const moving = vehicles.filter(isMoving).length;

  function toggleRunning() {
    setFleet((current) => ({ ...current, isRunning: !current.isRunning }));
  }

  return (
    <header className='flex h-12 shrink-0 items-center gap-3 px-4'>
      <CompanyMark seed={SITE_NAME} className='size-6 rounded-md' />
      <h1 className='text-sm font-semibold'>{SITE_NAME}</h1>
      <p className='text-muted-foreground truncate text-xs tabular-nums'>
        {moving} of {vehicles.length} moving
      </p>
      <Badge variant='secondary' className='ms-auto'>
        Simulated site
      </Badge>
      <Button
        variant='ghost'
        size='icon-sm'
        aria-label={runLabelOf(isRunning)}
        onClick={toggleRunning}
        className='shrink-0'
      >
        {isRunning && <PauseIcon />}
        {!isRunning && <PlayIcon />}
      </Button>
    </header>
  );
}

const PANELS: Record<Panel, React.ComponentType<FleetProps>> = {
  fleet: FleetList,
  missions: Missions,
  alerts: Alerts,
};

type Place = {
  vehicle: number | null;
  isPlanning: boolean;
};

function landingsOf(before: Place, now: Place) {
  const landings: string[] = [];
  if (now.isPlanning) {
    landings.push("[aria-label='Cargo']");
  }
  if (before.isPlanning) {
    landings.push('[data-plan-open]');
  }
  if (now.vehicle !== null) {
    landings.push("[aria-label='Close the vehicle']");
  }
  if (before.vehicle !== null) {
    landings.push(`[data-vehicle='${before.vehicle}']`);
  }
  return landings;
}

export default function App13() {
  const [fleet, setFleet] = useState(FIRST_FLEET);
  const { isRunning, panel, spoken } = fleet;
  const selected = selectedOf(fleet);
  const isDetailOpen = selected !== undefined;
  const PanelBody = PANELS[panel];
  const place = { vehicle: fleet.selected, isPlanning: fleet.plan !== null };
  const keepFocus = useKeptFocus<Place>(place, landingsOf);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const timer = setInterval(() => setFleet(withTick), TICK_MS);
    return () => clearInterval(timer);
  }, [isRunning]);

  function showPanel(next: Panel) {
    setFleet((current) => ({ ...current, panel: next }));
  }

  function handleKeys(event: React.KeyboardEvent<HTMLDivElement>) {
    // NOTE: React also sends up the keys pressed in a menu rendered outside this page.
    const isInside = event.currentTarget.contains(event.target as Node);
    const isEscape = event.key === 'Escape';
    const isWalk = event.key === 'ArrowDown' || event.key === 'ArrowUp';
    if (!isInside) {
      return;
    }
    if (isEscape) {
      setFleet(withEscape);
    }
    if (isEscape || isWalk) {
      keepFocus();
    }
  }

  return (
    <div
      tabIndex={-1}
      onClick={keepFocus}
      onKeyDown={handleKeys}
      className='bg-sidebar text-foreground @container h-dvh min-h-[40rem] w-full overflow-hidden outline-none'
    >
      <div className='flex h-full flex-col'>
        <TopBar fleet={fleet} setFleet={setFleet} />
        <main
          tabIndex={-1}
          className='relative flex min-h-0 flex-1 flex-col outline-none'
        >
          <div className={cn(MAP_SIDE, mapLookOf(isDetailOpen))}>
            <SiteMap fleet={fleet} setFleet={setFleet} />
          </div>
          <section
            aria-label='Operations'
            className={cn(LIST_SIDE, listLookOf(isDetailOpen))}
          >
            <Segments
              label='Panel'
              value={panel}
              segments={panelSegmentsOf(fleet)}
              onValueChange={showPanel}
              className='w-full shrink-0'
              itemClassName='flex-1'
            />
            <div className='-m-1 min-h-0 flex-1 overflow-y-auto p-1'>
              <PanelBody fleet={fleet} setFleet={setFleet} />
            </div>
          </section>
          {selected && (
            <aside aria-label='Vehicle' className={DETAIL_SIDE}>
              <Detail vehicle={selected} fleet={fleet} setFleet={setFleet} />
            </aside>
          )}
        </main>
        <LiveRegion message={spoken} />
      </div>
    </div>
  );
}
