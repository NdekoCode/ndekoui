'use client';

import { useEffect, useState } from 'react';

import { PlugIcon, SearchIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { BrandTile } from '@/registry/ndeko/ui/brand-tile';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { Input } from '@/registry/ndeko/ui/input';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { Segments } from '@/registry/ndeko/ui/segments';

import { AccountRow } from './accounts';
import { ConsentDialog, DisconnectDialog } from './dialogs';
import {
  ask,
  clearSearch,
  finish,
  FIRST_HUB,
  KIND_FILTERS,
  offeredOf,
  type HubProps,
  type Service,
} from './model';

const CARD =
  'bg-card hairline-ring ring-border rounded-xl p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const CONNECT_MS = 1000;

type OfferRowProps = {
  service: Service;
  onConnect: () => void;
};

function OfferRow({ service, onConnect }: OfferRowProps) {
  return (
    <li className='bg-foreground/[0.03] flex items-center gap-3 rounded-lg p-3'>
      <BrandTile brand={service.brand} />
      <div className='min-w-0 flex-1'>
        <p className='truncate text-[13px] font-medium'>{service.name}</p>
        <p className='text-muted-foreground text-xs text-pretty'>
          {service.hint}
        </p>
      </div>
      <Button
        variant='outline'
        size='sm'
        aria-label={`Connect ${service.name}`}
        onClick={onConnect}
      >
        Connect
      </Button>
    </li>
  );
}

function Offers({ hub, setHub }: HubProps) {
  const offered = offeredOf(hub);
  const isEmpty = offered.length === 0;

  return (
    <section className={cn(CARD, 'flex flex-col gap-4')}>
      <h2 className='text-sm font-medium'>Add a service</h2>
      <div className='flex flex-col gap-2 @xl:flex-row'>
        <div className='relative min-w-0 flex-1'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2' />
          <Input
            type='search'
            aria-label='Search a service'
            placeholder='Search a service'
            value={hub.query}
            onValueChange={(query) => setHub((now) => ({ ...now, query }))}
            className='pl-8'
          />
        </div>
        <Segments
          label='Kind of service'
          value={hub.kind}
          segments={KIND_FILTERS}
          onValueChange={(kind) => setHub((now) => ({ ...now, kind }))}
        />
      </div>
      {isEmpty && (
        <EmptyState
          title='Nothing left to add here'
          description='Every service that matches is connected, or the name is different.'
        >
          <Button variant='outline' onClick={() => setHub(clearSearch)}>
            Show every service
          </Button>
        </EmptyState>
      )}
      {!isEmpty && (
        <ul className='grid gap-2 @2xl:grid-cols-2'>
          {offered.map((service) => (
            <OfferRow
              key={service.name}
              service={service}
              onConnect={() => setHub((now) => ask(now, service.name))}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

export default function Settings13() {
  const [hub, setHub] = useState(FIRST_HUB);
  const isWorking = hub.working !== null;
  const isEmpty = hub.accounts.length === 0;

  useEffect(() => {
    if (!isWorking) {
      return;
    }
    const timer = setTimeout(() => setHub(finish), CONNECT_MS);
    return () => clearTimeout(timer);
  }, [isWorking]);

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full px-4 py-8'>
      <div className='mx-auto flex max-w-3xl flex-col gap-5'>
        <header>
          <h1 className='text-xl font-semibold'>Integrations</h1>
          <p className='text-muted-foreground text-[13px]'>
            The services Loom talks to, and what each one may do.
          </p>
        </header>
        <section className={CARD}>
          <h2 className='text-sm font-medium'>Connected accounts</h2>
          {isEmpty && (
            <EmptyState
              icon={<PlugIcon />}
              title='Nothing is connected'
              description='Pick a service below to start.'
            />
          )}
          <ul className='mt-1 flex flex-col'>
            {hub.accounts.map((account) => (
              <AccountRow
                key={account.name}
                account={account}
                hub={hub}
                setHub={setHub}
              />
            ))}
          </ul>
        </section>
        <Offers hub={hub} setHub={setHub} />
      </div>
      <ConsentDialog hub={hub} setHub={setHub} />
      <DisconnectDialog hub={hub} setHub={setHub} />
      <LiveRegion message={hub.spoken} />
    </div>
  );
}
