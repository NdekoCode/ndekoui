'use client';

import {
  CheckIcon,
  ChevronDownIcon,
  TriangleAlertIcon,
  UnlinkIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { BrandTile } from '@/registry/ndeko/ui/brand-tile';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';

import {
  ask,
  askToLeave,
  serviceNamed,
  toggleOpen,
  type Account,
  type HubProps,
} from './model';

const CHEVRON =
  'transition-transform duration-200 motion-reduce:transition-none';

function detailLabelOf(isOpen: boolean) {
  if (isOpen) {
    return 'Hide the details of';
  }
  return 'Show the details of';
}

type AccountRowProps = HubProps & {
  account: Account;
};

export function AccountRow({ account, hub, setHub }: AccountRowProps) {
  const { name, owner, synced, isBroken } = account;
  const service = serviceNamed(name);
  const isOpen = hub.opened === name;

  return (
    <li className='flex flex-col py-2'>
      <div className='flex items-center gap-3'>
        <BrandTile brand={service.brand} />
        <div className='min-w-0 flex-1'>
          <p className='truncate text-[13px] font-medium'>{name}</p>
          {isBroken && (
            <p className='text-warning-foreground flex items-center gap-1 text-xs'>
              <TriangleAlertIcon className='size-3.5 shrink-0' />
              {synced}
            </p>
          )}
          {!isBroken && (
            <p className='text-muted-foreground truncate text-xs'>{synced}</p>
          )}
        </div>
        {isBroken && (
          <Button
            variant='outline'
            size='sm'
            onClick={() => setHub((now) => ask(now, name))}
          >
            Renew access
          </Button>
        )}
        <Button
          variant='ghost'
          size='icon-sm'
          aria-expanded={isOpen}
          aria-label={`${detailLabelOf(isOpen)} ${name}`}
          onClick={() => setHub((now) => toggleOpen(now, name))}
        >
          <ChevronDownIcon className={cn(CHEVRON, isOpen && 'rotate-180')} />
        </Button>
      </div>
      <Fold open={isOpen}>
        <div className='flex flex-col gap-3 pt-3 pb-1 pl-12'>
          <p className='text-muted-foreground text-xs'>
            {`Connected as ${owner}. It can:`}
          </p>
          <ul className='flex flex-col gap-1.5'>
            {service.rights.map((right) => (
              <li key={right} className='flex items-center gap-2 text-[13px]'>
                <CheckIcon className='text-success-foreground size-3.5 shrink-0' />
                {right}
              </li>
            ))}
          </ul>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setHub((now) => askToLeave(now, name))}
            className='text-destructive-ink self-start'
          >
            <UnlinkIcon />
            Disconnect
          </Button>
        </div>
      </Fold>
    </li>
  );
}
