'use client';

import { cn } from '@/registry/ndeko/lib/utils';

import { PLACES, ROADS, type Place } from './data';
import {
  selectedOf,
  type Fleet,
  type FleetProps,
  type Vehicle,
  type VehicleStatus,
} from './model';
import { lineOf, type Point } from './route';

const MARK =
  'cursor-pointer transition-transform duration-500 ease-linear motion-reduce:transition-none';

const NAME = 'fill-muted-foreground text-[4.8px] font-medium @5xl:text-[4.2px]';

const MARK_LOOKS: Record<VehicleStatus, string> = {
  working: 'text-primary-ink',
  idle: 'text-foreground',
  returning: 'text-muted-foreground',
  charging: 'text-muted-foreground',
  held: 'text-warning-foreground',
  blocked: 'text-destructive-ink',
};

function markStyleOf(place: Point) {
  const x = place.x.toFixed(2);
  const y = place.y.toFixed(2);
  return { transform: `translate(${x}px,${y}px)` };
}

function selectedLineOf(fleet: Fleet) {
  const vehicle = selectedOf(fleet);
  if (!vehicle) {
    return '';
  }
  return lineOf(vehicle.place, vehicle.path);
}

function Building({ place }: { place: Place }) {
  const { corner, width, height, name } = place;
  const middleX = corner.x + width / 2;
  const middleY = corner.y + height / 2;

  return (
    <g>
      <rect
        x={corner.x}
        y={corner.y}
        width={width}
        height={height}
        rx='2'
        strokeWidth='0.4'
        className='fill-card stroke-border'
      />
      <text
        x={middleX}
        y={middleY}
        textAnchor='middle'
        dominantBaseline='central'
        fontSize='4.2'
        className={NAME}
      >
        {name}
      </text>
    </g>
  );
}

type VehicleMarkProps = {
  vehicle: Vehicle;
  isSelected: boolean;
  onSelect: () => void;
};

function VehicleMark({ vehicle, isSelected, onSelect }: VehicleMarkProps) {
  return (
    <g
      onClick={onSelect}
      style={markStyleOf(vehicle.place)}
      className={cn(MARK, MARK_LOOKS[vehicle.status])}
    >
      {isSelected && <circle r='6.4' className='fill-current opacity-20' />}
      <circle r='4' strokeWidth='1.2' className='fill-card stroke-current' />
      <text
        textAnchor='middle'
        dominantBaseline='central'
        fontSize='4'
        className='fill-foreground font-semibold tabular-nums'
      >
        {vehicle.id}
      </text>
    </g>
  );
}

export function SiteMap({ fleet, setFleet }: FleetProps) {
  function select(id: number) {
    setFleet((current) => ({ ...current, selected: id }));
  }

  return (
    <svg
      viewBox='0 0 160 100'
      preserveAspectRatio='xMidYMid meet'
      role='img'
      aria-label='Site map with every vehicle, the list holds the same information'
      className='size-full select-none'
    >
      <path
        d={ROADS}
        fill='none'
        strokeWidth='7'
        strokeLinecap='round'
        className='stroke-foreground/[0.08]'
      />
      {PLACES.map((place) => (
        <Building key={place.name} place={place} />
      ))}
      <path
        d={selectedLineOf(fleet)}
        fill='none'
        strokeWidth='1.2'
        strokeLinecap='round'
        strokeLinejoin='round'
        className='stroke-primary'
      />
      {fleet.vehicles.map((vehicle) => (
        <VehicleMark
          key={vehicle.id}
          vehicle={vehicle}
          isSelected={vehicle.id === fleet.selected}
          onSelect={() => select(vehicle.id)}
        />
      ))}
    </svg>
  );
}
