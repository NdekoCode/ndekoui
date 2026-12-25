'use client';

import { CheckIcon, UnlinkIcon } from '@/registry/ndeko/lib/icons';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/registry/ndeko/ui/alert-dialog';
import { BrandTile } from '@/registry/ndeko/ui/brand-tile';
import { Button } from '@/registry/ndeko/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/registry/ndeko/ui/dialog';

import {
  allow,
  disconnect,
  serviceNamed,
  stayConnected,
  stopAsking,
  type HubProps,
} from './model';

export function ConsentDialog({ hub, setHub }: HubProps) {
  const service = serviceNamed(hub.asked);
  const isWorking = hub.working !== null;

  function close() {
    setHub(stopAsking);
  }

  return (
    <Dialog open={hub.consent !== null} onOpenChange={close}>
      <DialogContent className='max-w-sm'>
        <DialogHeader>
          <BrandTile brand={service.brand} />
          <DialogTitle>{`Connect ${service.name}`}</DialogTitle>
          <DialogDescription>
            Loom will be able to do this, and nothing else.
          </DialogDescription>
        </DialogHeader>
        <ul className='flex flex-col gap-2'>
          {service.rights.map((right) => (
            <li key={right} className='flex items-center gap-2 text-[13px]'>
              <CheckIcon className='text-success-foreground size-4 shrink-0' />
              {right}
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button variant='ghost' disabled={isWorking} onClick={close}>
            Not now
          </Button>
          <Button
            disabled={isWorking}
            aria-busy={isWorking}
            onClick={() => setHub(allow)}
          >
            {isWorking && 'Connecting'}
            {!isWorking && 'Allow and connect'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DisconnectDialog({ hub, setHub }: HubProps) {
  return (
    <AlertDialog
      open={hub.leaving !== null}
      onOpenChange={() => setHub(stayConnected)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{`Disconnect ${hub.asked}`}</AlertDialogTitle>
          <AlertDialogDescription>
            Links already in your tasks stay, but they stop updating for
            everyone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Stay connected</AlertDialogCancel>
          <AlertDialogAction
            variant='destructive'
            onClick={() => setHub(disconnect)}
          >
            <UnlinkIcon />
            Disconnect
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
