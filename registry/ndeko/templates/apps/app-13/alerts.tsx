'use client';

import { TriangleAlertIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';

import { nameOf, withAcknowledged, type Alert, type FleetProps } from './model';
import { EmptyList } from './parts';

type AlertItemProps = {
  alert: Alert;
  name: string;
  onLocate: () => void;
  onAcknowledge: () => void;
};

function AlertItem({ alert, name, onLocate, onAcknowledge }: AlertItemProps) {
  return (
    <li className='bg-foreground/[0.03] flex flex-col gap-2 rounded-lg p-3'>
      <div className='flex gap-2.5'>
        <TriangleAlertIcon className='text-warning-foreground mt-0.5 size-4 shrink-0' />
        <div className='flex min-w-0 flex-col leading-snug'>
          <span className='text-[13px] font-medium'>{name}</span>
          <span className='text-muted-foreground text-xs text-pretty'>
            {alert.text}
          </span>
        </div>
      </div>
      <div className='flex items-center gap-2 ps-6.5'>
        <Button
          variant='outline'
          size='sm'
          aria-label={`Show ${name}`}
          onClick={onLocate}
        >
          Show vehicle
        </Button>
        {alert.isRead && (
          <span className='text-muted-foreground text-xs'>Acknowledged</span>
        )}
        {!alert.isRead && (
          <Button variant='ghost' size='sm' onClick={onAcknowledge}>
            Acknowledge
          </Button>
        )}
      </div>
    </li>
  );
}

export function Alerts({ fleet, setFleet }: FleetProps) {
  function showFleet() {
    setFleet((current) => ({ ...current, panel: 'fleet' }));
  }

  function locate(vehicle: number) {
    setFleet((current) => ({ ...current, selected: vehicle }));
  }

  function acknowledge(id: number) {
    setFleet((current) => withAcknowledged(current, id));
  }

  if (fleet.alerts.length === 0) {
    return (
      <EmptyList
        title='No alert'
        line='A blocked vehicle or a low battery shows up here.'
        action='See the fleet'
        onAction={showFleet}
      />
    );
  }

  return (
    <ul className='flex flex-col gap-1.5'>
      {fleet.alerts.map((alert) => (
        <AlertItem
          key={alert.id}
          alert={alert}
          name={nameOf(fleet, alert.vehicle)}
          onLocate={() => locate(alert.vehicle)}
          onAcknowledge={() => acknowledge(alert.id)}
        />
      ))}
    </ul>
  );
}
