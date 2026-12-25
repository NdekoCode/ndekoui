'use client';

import { cn } from '@/registry/ndeko/lib/utils';
import { Segments } from '@/registry/ndeko/ui/segments';

import { focusLater } from './dom';
import {
  FILTERS,
  percentOf,
  shownVehiclesOf,
  vehicleLineOf,
  withStep,
  type FleetFilter,
  type FleetProps,
  type Vehicle,
} from './model';
import { BatteryMeter, EmptyList, SearchField, StatusBadge } from './parts';

const OPEN_ROW = "[aria-label='Vehicles'] [aria-pressed='true']";

const ROW =
  'focus-visible:ring-ring/25 grid w-full cursor-pointer grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-2.5 rounded-lg p-2 text-start outline-none transition-colors duration-150 focus-visible:ring-[3px]';

const FILTER_SEGMENTS = FILTERS.map((filter) => ({
  value: filter,
  label: filter,
}));

const STEPS: Partial<Record<string, number>> = {
  ArrowDown: 1,
  ArrowUp: -1,
};

function rowLookOf(isSelected: boolean) {
  if (isSelected) {
    return 'bg-primary/[0.08]';
  }
  return 'hover:bg-foreground/[0.04]';
}

type VehicleButtonProps = {
  vehicle: Vehicle;
  line: string;
  isSelected: boolean;
  onSelect: () => void;
};

function VehicleButton({
  vehicle,
  line,
  isSelected,
  onSelect,
}: VehicleButtonProps) {
  return (
    <button
      type='button'
      aria-pressed={isSelected}
      data-vehicle={vehicle.id}
      onClick={onSelect}
      className={cn(ROW, rowLookOf(isSelected))}
    >
      <span className='bg-foreground/[0.06] flex size-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums'>
        {vehicle.id}
      </span>
      <span className='flex min-w-0 flex-col leading-tight'>
        <span className='truncate text-[13px] font-medium'>{vehicle.name}</span>
        <span className='text-muted-foreground truncate text-xs'>{line}</span>
      </span>
      <span className='flex flex-col items-end gap-1'>
        <StatusBadge status={vehicle.status} />
        <BatteryMeter battery={percentOf(vehicle)} />
      </span>
    </button>
  );
}

export function FleetList({ fleet, setFleet }: FleetProps) {
  const vehicles = shownVehiclesOf(fleet);

  function changeQuery(query: string) {
    setFleet((current) => ({ ...current, query }));
  }

  function changeFilter(filter: FleetFilter) {
    setFleet((current) => ({ ...current, filter }));
  }

  function clearFilters() {
    setFleet((current) => ({ ...current, filter: 'All', query: '' }));
  }

  function select(id: number) {
    setFleet((current) => ({ ...current, selected: id }));
  }

  function walk(event: React.KeyboardEvent) {
    const step = STEPS[event.key];
    if (step === undefined) {
      return;
    }
    event.preventDefault();
    setFleet((current) => withStep(current, step));
    focusLater(OPEN_ROW);
  }

  return (
    <div className='flex flex-col gap-2'>
      <SearchField
        label='Search a vehicle'
        value={fleet.query}
        onChange={changeQuery}
      />
      <Segments
        label='Status'
        value={fleet.filter}
        segments={FILTER_SEGMENTS}
        onValueChange={changeFilter}
        className='w-full'
        itemClassName='flex-1'
      />
      {vehicles.length === 0 && (
        <EmptyList
          title='No vehicle here'
          line='Try another name, or look at the whole fleet again.'
          action='Show all vehicles'
          onAction={clearFilters}
        />
      )}
      <div
        role='group'
        aria-label='Vehicles'
        onKeyDown={walk}
        className='flex flex-col gap-px'
      >
        {vehicles.map((vehicle) => (
          <VehicleButton
            key={vehicle.id}
            vehicle={vehicle}
            line={vehicleLineOf(fleet, vehicle)}
            isSelected={vehicle.id === fleet.selected}
            onSelect={() => select(vehicle.id)}
          />
        ))}
      </div>
    </div>
  );
}
