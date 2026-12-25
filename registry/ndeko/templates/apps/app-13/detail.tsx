'use client';

import { XIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import {
  cargoOf,
  isDocked,
  isMoving,
  isReady,
  isStopped,
  KIND_LABELS,
  percentOf,
  routeLabelOf,
  waitingMissionsOf,
  withHold,
  withRecall,
  withResume,
  withSend,
  type FleetProps,
  type Vehicle,
} from './model';
import { BatteryMeter, StatusBadge } from './parts';
import { lengthOf, metresLabelOf } from './route';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex justify-between gap-3 text-[13px]'>
      <dt className='text-muted-foreground'>{label}</dt>
      <dd className='truncate font-medium tabular-nums'>{value}</dd>
    </div>
  );
}

type VehicleProps = FleetProps & {
  vehicle: Vehicle;
};

function Offers({ vehicle, fleet, setFleet }: VehicleProps) {
  const missions = waitingMissionsOf(fleet);

  function send(mission: number) {
    setFleet((current) => withSend(current, vehicle.id, mission));
  }

  if (missions.length === 0) {
    return (
      <p className='text-muted-foreground text-xs'>No mission is waiting.</p>
    );
  }

  return (
    <section className='flex flex-col gap-1.5'>
      <h3 className='text-[13px] font-medium'>Give it a mission</h3>
      <ul className='flex flex-col gap-1'>
        {missions.map((mission) => (
          <li key={mission.id} className='flex items-center gap-2'>
            <span className='flex min-w-0 flex-1 flex-col leading-tight'>
              <span className='truncate text-[13px]'>{mission.cargo}</span>
              <span className='text-muted-foreground truncate text-xs'>
                {routeLabelOf(mission)}
              </span>
            </span>
            <Button
              variant='outline'
              size='sm'
              aria-label={`Send for ${mission.cargo}`}
              onClick={() => send(mission.id)}
            >
              Send
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Detail({ vehicle, fleet, setFleet }: VehicleProps) {
  const { id } = vehicle;
  const hasStopped = isStopped(vehicle);
  const left = lengthOf(vehicle.place, vehicle.path);

  function close() {
    setFleet((current) => ({ ...current, selected: null }));
  }

  function resume() {
    setFleet((current) => withResume(current, id));
  }

  function hold() {
    setFleet((current) => withHold(current, id));
  }

  function recall() {
    setFleet((current) => withRecall(current, id));
  }

  return (
    <div className='flex flex-col gap-4 p-4'>
      <div className='flex items-start gap-2'>
        <div className='flex min-w-0 flex-1 flex-col'>
          <h2 className='truncate text-sm font-semibold'>{vehicle.name}</h2>
          <p className='text-muted-foreground text-xs'>
            {KIND_LABELS[vehicle.kind]} {id}
          </p>
        </div>
        <StatusBadge status={vehicle.status} />
        <Button
          variant='ghost'
          size='icon-sm'
          aria-label='Close the vehicle'
          onClick={close}
          className='-me-1.5 -mt-1.5'
        >
          <XIcon />
        </Button>
      </div>
      <dl className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'>
        <div className='flex items-center justify-between gap-3 text-[13px]'>
          <dt className='text-muted-foreground'>Battery</dt>
          <dd>
            <BatteryMeter battery={percentOf(vehicle)} />
          </dd>
        </div>
        <Fact label='Mission' value={cargoOf(fleet, vehicle)} />
        <Fact label='To next stop' value={metresLabelOf(left)} />
      </dl>
      <div className='grid grid-cols-2 gap-2'>
        {hasStopped && (
          <Button size='sm' onClick={resume}>
            Resume
          </Button>
        )}
        {!hasStopped && (
          <Button
            variant='outline'
            size='sm'
            disabled={!isMoving(vehicle)}
            onClick={hold}
          >
            Hold
          </Button>
        )}
        <Button
          variant='outline'
          size='sm'
          disabled={isDocked(vehicle)}
          onClick={recall}
        >
          Return to dock
        </Button>
      </div>
      {isReady(vehicle) && (
        <Offers vehicle={vehicle} fleet={fleet} setFleet={setFleet} />
      )}
    </div>
  );
}
