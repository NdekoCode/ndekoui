'use client';

import { LaptopIcon, SmartphoneIcon } from '@/registry/ndeko/lib/icons';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';

import type { Console } from './console';
import type { Device } from './data';
import { PanelRow, RowMark, RowPanel } from './panel';

function hintOf(isAlone: boolean) {
  if (isAlone) {
    return 'Only this device is signed in.';
  }
  return 'Do you see a device you do not know? Sign it out, then change your password.';
}

type DeviceRowProps = {
  console: Console;
  device: Device;
};

function DeviceRow({ console, device }: DeviceRowProps) {
  return (
    <PanelRow
      lead={
        <RowMark>
          {device.isPhone && <SmartphoneIcon className='size-4' />}
          {!device.isPhone && <LaptopIcon className='size-4' />}
        </RowMark>
      }
      title={device.name}
      line={`${device.place}, ${device.seen}`}
    >
      {device.isCurrent && <Badge variant='success'>This device</Badge>}
      {!device.isCurrent && (
        <Button
          variant='outline'
          aria-label={`Sign out ${device.name}`}
          onClick={() => console.signOutDevice(device.id, device.name)}
        >
          Sign out
        </Button>
      )}
    </PanelRow>
  );
}

type SessionsPageProps = {
  console: Console;
};

export function SessionsPage({ console }: SessionsPageProps) {
  const isAlone = console.devices.length === 1;

  return (
    <>
      <RowPanel label='Signed-in devices'>
        {console.devices.map((device) => (
          <DeviceRow key={device.id} console={console} device={device} />
        ))}
      </RowPanel>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <p aria-live='polite' className='text-muted-foreground text-[13px]'>
          {hintOf(isAlone)}
        </p>
        <Button
          variant='outline'
          disabled={isAlone}
          onClick={() => console.askAbout({ kind: 'sign-out-others' })}
        >
          Sign out the others
        </Button>
      </div>
    </>
  );
}
