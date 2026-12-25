'use client';

import { useState } from 'react';

import { Segments } from '@/registry/ndeko/ui/segments';
import { Switch } from '@/registry/ndeko/ui/switch';

import type { Console } from './console';
import {
  OWNER,
  PERMISSIONS,
  ROLES,
  ROLE_SEGMENTS,
  isGranted,
  peopleLineOf,
} from './data';
import { PanelRow, RowPanel } from './panel';

type RolesPageProps = {
  console: Console;
};

export function RolesPage({ console }: RolesPageProps) {
  const [role, setRole] = useState(ROLES[0]);
  const holders = console.members.filter((member) => member.role === role);
  const isOwner = role === OWNER;

  return (
    <>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Segments
          value={role}
          segments={ROLE_SEGMENTS}
          onValueChange={setRole}
          label='Role'
        />
        <p aria-live='polite' className='text-muted-foreground text-xs'>
          {peopleLineOf(holders.length)}
        </p>
      </div>
      <RowPanel label='Permissions'>
        {PERMISSIONS.map((permission) => (
          <PanelRow
            key={permission.id}
            title={permission.label}
            line={permission.line}
          >
            <Switch
              aria-label={`${permission.label} for ${role}`}
              checked={isGranted(console.grants, role, permission.id)}
              disabled={isOwner}
              onCheckedChange={() => console.toggleGrant(role, permission)}
            />
          </PanelRow>
        ))}
      </RowPanel>
      {isOwner && (
        <p className='text-muted-foreground text-xs'>
          The owner can always do everything.
        </p>
      )}
    </>
  );
}
