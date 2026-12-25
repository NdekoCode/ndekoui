'use client';

import { useState } from 'react';

import { TriangleAlertIcon } from '@/registry/ndeko/lib/icons';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';

import { DangerZone } from './danger';
import { Domains } from './domains';
import { IdentityForm } from './identity';
import { FIRST_ORGANIZATION, keep } from './model';

type DeletionNoticeProps = {
  onKeep: () => void;
};

function DeletionNotice({ onKeep }: DeletionNoticeProps) {
  return (
    <div
      role='status'
      className='bg-destructive/10 text-destructive-ink flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0'
    >
      <TriangleAlertIcon className='size-4 shrink-0' />
      <p className='min-w-0 flex-1 text-[13px] font-medium'>
        This organization is deleted in 14 days.
      </p>
      <Button
        variant='outline'
        size='sm'
        onClick={onKeep}
        className='text-foreground'
      >
        Keep it
      </Button>
    </div>
  );
}

export default function Settings09() {
  const [organization, setOrganization] = useState(FIRST_ORGANIZATION);

  return (
    <div className='bg-background text-foreground @container min-h-dvh w-full px-4 py-8'>
      <div className='mx-auto flex max-w-2xl flex-col gap-5'>
        <header>
          <h1 className='text-xl font-semibold'>Organization</h1>
          <p className='text-muted-foreground text-[13px]'>
            Its name, who walks in, and who holds the keys.
          </p>
        </header>
        {organization.isDeleting && (
          <DeletionNotice onKeep={() => setOrganization(keep)} />
        )}
        <IdentityForm
          organization={organization}
          setOrganization={setOrganization}
        />
        <Domains
          organization={organization}
          setOrganization={setOrganization}
        />
        <DangerZone
          organization={organization}
          setOrganization={setOrganization}
        />
      </div>
      <LiveRegion message={organization.spoken} />
    </div>
  );
}
