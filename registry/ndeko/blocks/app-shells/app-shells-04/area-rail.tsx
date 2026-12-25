'use client';

import { BoxIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/registry/ndeko/ui/tooltip';

import { AREA_ICONS } from './glyphs';
import { AREA_INFO, AREAS, openArea, type Area, type DeskProps } from './model';

const RAIL =
  'hairline-r border-border bg-sidebar hidden w-14 shrink-0 flex-col items-center gap-1 py-3 @3xl/sidebar:flex';

const MARK =
  'bg-primary text-primary-foreground mb-3 flex size-8 items-center justify-center rounded-lg [&_svg]:size-4';

const AREA =
  'focus-visible:ring-ring/25 flex cursor-pointer items-center justify-center rounded-md outline-none transition-colors duration-150 focus-visible:ring-[3px] [&_svg]:size-[1.125rem]';

const TABS =
  'bg-foreground/[0.04] grid grid-cols-3 gap-1 rounded-lg p-1 @3xl/sidebar:hidden';

function lookOf(isActive: boolean) {
  if (isActive) {
    return 'bg-foreground/[0.08] text-foreground';
  }
  return 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground';
}

type AreaItemProps = DeskProps & {
  area: Area;
};

function RailItem({ area, desk, setDesk }: AreaItemProps) {
  const isActive = desk.area === area;
  const { label } = AREA_INFO[area];
  const AreaIcon = AREA_ICONS[area];

  return (
    <Tooltip>
      <TooltipTrigger
        type='button'
        aria-label={label}
        aria-current={isActive || undefined}
        onClick={() => setDesk((now) => openArea(now, area))}
        className={cn(AREA, 'size-10', lookOf(isActive))}
      >
        <AreaIcon />
      </TooltipTrigger>
      <TooltipContent side='right'>{label}</TooltipContent>
    </Tooltip>
  );
}

export function AreaRail(props: DeskProps) {
  return (
    <nav aria-label='Areas' className={RAIL}>
      <span aria-hidden='true' className={MARK}>
        <BoxIcon />
      </span>
      {AREAS.map((area) => (
        <RailItem key={area} area={area} {...props} />
      ))}
      <Avatar seed='Sana Whitlock' className='mt-auto size-8' />
    </nav>
  );
}

function AreaTab({ area, desk, setDesk }: AreaItemProps) {
  const isActive = desk.area === area;
  const AreaIcon = AREA_ICONS[area];

  return (
    <button
      type='button'
      aria-current={isActive || undefined}
      onClick={() => setDesk((now) => openArea(now, area))}
      className={cn(
        AREA,
        'h-11 flex-col gap-0.5 text-[11px] font-medium',
        lookOf(isActive)
      )}
    >
      <AreaIcon />
      {AREA_INFO[area].label}
    </button>
  );
}

export function AreaTabs(props: DeskProps) {
  return (
    <nav aria-label='Areas' className={TABS}>
      {AREAS.map((area) => (
        <AreaTab key={area} area={area} {...props} />
      ))}
    </nav>
  );
}
