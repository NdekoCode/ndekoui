'use client';

import { useState } from 'react';

import { cn } from '@/registry/ndeko/lib/utils';
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuGroupLabel,
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from '@/registry/ndeko/ui/context-menu';

const FRAME =
  'bg-background hairline-ring ring-border w-full min-w-0 max-w-2xl rounded-2xl p-1';

const PLAN =
  'bg-card hairline-ring ring-border relative h-72 overflow-hidden rounded-xl';

const GRID_LINES = {
  backgroundImage:
    'linear-gradient(to right,color-mix(in oklab,var(--foreground) 9%,transparent) 1px,transparent 1px),linear-gradient(to bottom,color-mix(in oklab,var(--foreground) 9%,transparent) 1px,transparent 1px)',
  backgroundSize: '24px 24px',
};

const DRAWING =
  'absolute inset-0 transition-[scale] duration-200 ease-(--ease-out-strong) motion-reduce:transition-none';

const ROOM =
  'border-foreground/40 absolute flex flex-col items-center justify-center rounded-sm border text-center';

const ZOOMS = [
  { value: '0.75', label: '75%' },
  { value: '1', label: '100%' },
  { value: '1.25', label: '125%' },
  { value: '1.5', label: '150%' },
];

const ROOMS = [
  {
    name: 'Kitchen',
    area: '14 m2',
    place: { left: '12%', top: '14%', width: '30%', height: '36%' },
  },
  {
    name: 'Living room',
    area: '26 m2',
    place: { left: '42%', top: '14%', width: '44%', height: '46%' },
  },
  {
    name: 'Bath',
    area: '5 m2',
    place: { left: '12%', top: '50%', width: '16%', height: '36%' },
  },
  {
    name: 'Hall',
    area: '7 m2',
    place: { left: '28%', top: '50%', width: '14%', height: '36%' },
  },
  {
    name: 'Bedroom',
    area: '17 m2',
    place: { left: '42%', top: '60%', width: '44%', height: '26%' },
  },
];

type View = {
  zoom: string;
  hasGrid: boolean;
  hasNames: boolean;
  hasAreas: boolean;
};

const FIRST_VIEW: View = {
  zoom: '1',
  hasGrid: true,
  hasNames: true,
  hasAreas: false,
};

function summaryOf({ zoom, hasGrid, hasAreas }: View) {
  const found = ZOOMS.find(({ value }) => value === zoom);
  const parts = [`Zoom ${found?.label ?? '100%'}`];
  if (hasGrid) {
    parts.push('grid shown');
  }
  if (hasAreas) {
    parts.push('areas shown');
  }
  return parts.join(', ');
}

function fadedUnless(isShown: boolean) {
  if (isShown) {
    return 'opacity-100';
  }
  return 'opacity-0';
}

export default function ContextMenu02() {
  const [view, setView] = useState(FIRST_VIEW);
  const { zoom, hasGrid, hasNames, hasAreas } = view;

  function change(next: Partial<View>) {
    setView({ ...view, ...next });
  }

  return (
    <div className={FRAME}>
      <ContextMenu>
        <ContextMenuTrigger>
          <div
            role='img'
            tabIndex={0}
            aria-label='Floor plan of a two room flat'
            className={cn(
              PLAN,
              'focus-visible:ring-ring/25 outline-none focus-visible:ring-[3px]'
            )}
          >
            <div
              aria-hidden='true'
              style={GRID_LINES}
              className={cn(
                'absolute inset-0 transition-opacity duration-200',
                fadedUnless(hasGrid)
              )}
            />
            <div className={DRAWING} style={{ scale: zoom }}>
              {ROOMS.map((room) => (
                <div key={room.name} className={ROOM} style={room.place}>
                  <span
                    className={cn(
                      'max-w-full truncate px-1 text-xs font-medium transition-opacity duration-150',
                      fadedUnless(hasNames)
                    )}
                  >
                    {room.name}
                  </span>
                  {hasAreas && (
                    <span className='text-muted-foreground text-[11px] tabular-nums transition-opacity duration-150 starting:opacity-0'>
                      {room.area}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent label='Plan view' className='min-w-56'>
          <ContextMenuCheckboxItem
            checked={hasGrid}
            onCheckedChange={(next) => change({ hasGrid: next })}
          >
            Grid
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem
            checked={hasNames}
            onCheckedChange={(next) => change({ hasNames: next })}
          >
            Room names
          </ContextMenuCheckboxItem>
          <ContextMenuCheckboxItem
            checked={hasAreas}
            onCheckedChange={(next) => change({ hasAreas: next })}
          >
            Room areas
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuGroup>
            <ContextMenuGroupLabel>Zoom</ContextMenuGroupLabel>
            <ContextMenuRadioGroup
              value={zoom}
              onValueChange={(next: string) => change({ zoom: next })}
            >
              {ZOOMS.map(({ value, label }) => (
                <ContextMenuRadioItem key={value} value={value}>
                  {label}
                </ContextMenuRadioItem>
              ))}
            </ContextMenuRadioGroup>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={() => setView(FIRST_VIEW)}>
            Reset the view
            <ContextMenuShortcut>0</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <div className='text-muted-foreground flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 text-xs'>
        <p>Right press or hold the plan to change the view.</p>
        <p aria-live='polite' className='tabular-nums'>
          {summaryOf(view)}
        </p>
      </div>
    </div>
  );
}
