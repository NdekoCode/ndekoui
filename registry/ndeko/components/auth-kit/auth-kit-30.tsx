'use client';

import { useState } from 'react';
import { toast } from 'sonner';

import { CheckIcon, LockIcon, MinusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import { Segments, type Segment } from '@/registry/ndeko/ui/segments';

import { AccountPanel, PANEL_FOOT } from './_parts/account-kit';

const ROLES = ['Owner', 'Admin', 'Member', 'Viewer'];

const OWNER = 0;

const ROLE_SEGMENTS: Segment<string>[] = ROLES.map((role) => ({
  value: role,
  label: role,
}));

const GRID =
  'grid grid-cols-[minmax(0,1fr)_3.5rem] items-center sm:grid-cols-[minmax(0,1fr)_repeat(4,4.75rem)]';

type Permission = {
  title: string;
  line: string;
  group?: string;
  // NOTE: the position in the list of the permission this one cannot go without.
  needs?: number;
};

const PERMISSIONS: Permission[] = [
  {
    group: 'Projects',
    title: 'See projects',
    line: 'Open every project that is not private',
  },
  {
    title: 'Edit projects',
    line: 'Create, rename and change content',
    needs: 0,
  },
  {
    title: 'Delete projects',
    line: 'Deleted projects stay 30 days in the bin',
    needs: 1,
  },
  {
    group: 'People',
    title: 'See members',
    line: 'Names, emails and roles',
  },
  {
    title: 'Invite and remove',
    line: 'Anyone except the owner',
    needs: 3,
  },
  {
    group: 'Organisation',
    title: 'Read the audit log',
    line: 'Who did what, for the last 90 days',
  },
  {
    title: 'Manage sign in',
    line: 'Single sign-on, domains and two-factor',
    needs: 5,
  },
  {
    title: 'Manage billing',
    line: 'Plan, card and invoices',
  },
];

type Grants = boolean[][];

const DEFAULTS: Grants = [
  [true, true, true, true],
  [true, true, true, false],
  [true, true, false, false],
  [true, true, true, true],
  [true, true, false, false],
  [true, true, false, false],
  [true, true, false, false],
  [true, false, false, false],
];

function copyOf(grants: Grants) {
  return grants.map((row) => [...row]);
}

function granted(grants: Grants, permission: number, role: number) {
  const next = copyOf(grants);
  let current: number | undefined = permission;
  while (current !== undefined) {
    next[current][role] = true;
    current = PERMISSIONS[current].needs;
  }
  return next;
}

function revoked(grants: Grants, permission: number, role: number) {
  const next = copyOf(grants);
  next[permission][role] = false;
  PERMISSIONS.forEach(({ needs }, index) => {
    const isOrphan = needs !== undefined && !next[needs][role];
    if (isOrphan) {
      next[index][role] = false;
    }
  });
  return next;
}

function changeCountOf(grants: Grants, saved: Grants) {
  const before = saved.flat();
  const changes = grants.flat().filter((isOn, cell) => isOn !== before[cell]);
  return changes.length;
}

function cellClassOf(isPicked: boolean) {
  if (isPicked) {
    return 'flex min-h-11 items-center justify-center';
  }
  return 'hidden min-h-11 items-center justify-center sm:flex';
}

function lineOf({ line, needs }: Permission) {
  if (needs === undefined) {
    return line;
  }
  const neededTitle = PERMISSIONS[needs].title.toLowerCase();
  return `${line}. Needs ${neededTitle}`;
}

type PermissionRowProps = {
  permission: Permission;
  grants: boolean[];
  pickedRole: number;
  onChange: (role: number, isOn: boolean) => void;
};

function PermissionRow({
  permission,
  grants,
  pickedRole,
  onChange,
}: PermissionRowProps) {
  return (
    <>
      {permission.group && (
        <h3 className='text-muted-foreground px-4 pt-4 pb-1 text-xs font-medium sm:px-5'>
          {permission.group}
        </h3>
      )}
      <div
        className={cn(
          GRID,
          'hover:bg-foreground/[0.02] px-4 transition-colors duration-150 sm:px-5'
        )}
      >
        <div className='flex min-w-0 flex-col gap-0.5 py-2 pe-3'>
          <span className='font-medium'>{permission.title}</span>
          <span className='text-muted-foreground text-xs text-pretty'>
            {lineOf(permission)}
          </span>
        </div>
        {ROLES.map((name, role) => (
          <div key={name} className={cellClassOf(role === pickedRole)}>
            {role === OWNER && (
              <>
                <CheckIcon className='text-muted-foreground size-4' />
                <span className='sr-only'>Always on</span>
              </>
            )}
            {role !== OWNER && (
              <Checkbox
                aria-label={`${name}: ${permission.title}`}
                checked={grants[role]}
                onCheckedChange={(isOn) => onChange(role, isOn)}
              />
            )}
          </div>
        ))}
      </div>
    </>
  );
}

export default function AuthKit30() {
  const [saved, setSaved] = useState(DEFAULTS);
  const [grants, setGrants] = useState(DEFAULTS);
  const [pickedRole, setPickedRole] = useState(1);
  const changeCount = changeCountOf(grants, saved);

  function change(permission: number, role: number, isOn: boolean) {
    if (isOn) {
      setGrants(granted(grants, permission, role));
      return;
    }
    setGrants(revoked(grants, permission, role));
  }

  function save() {
    setSaved(grants);
    toast.success('Permissions saved');
  }

  return (
    <AccountPanel
      className='max-w-3xl'
      title='Roles and permissions'
      line='What each role can do in Fernhollow'
    >
      <div className='px-4 pb-1 sm:hidden'>
        <Segments
          value={ROLES[pickedRole]}
          segments={ROLE_SEGMENTS}
          label='Role'
          onValueChange={(name) => setPickedRole(ROLES.indexOf(name))}
        />
      </div>
      <div
        className={cn(
          GRID,
          'text-muted-foreground hidden px-5 text-xs font-medium sm:grid'
        )}
      >
        <span>Permission</span>
        {ROLES.map((name, role) => (
          <span
            key={name}
            className='flex items-center justify-center gap-1 py-2'
          >
            {role === OWNER && <LockIcon className='size-3' />}
            {name}
          </span>
        ))}
      </div>
      <div className='flex flex-col pb-3'>
        {PERMISSIONS.map((permission, index) => (
          <PermissionRow
            key={permission.title}
            permission={permission}
            grants={grants[index]}
            pickedRole={pickedRole}
            onChange={(role, isOn) => change(index, role, isOn)}
          />
        ))}
      </div>
      <Fold open={changeCount > 0}>
        <div className={PANEL_FOOT}>
          <span
            aria-live='polite'
            className='flex items-center gap-1.5 tabular-nums'
          >
            <MinusIcon className='text-warning-foreground size-3.5' />
            {countOf(changeCount, 'unsaved change')}
          </span>
          <div className='flex items-center gap-1.5'>
            <Button variant='ghost' size='sm' onClick={() => setGrants(saved)}>
              Discard
            </Button>
            <Button size='sm' className='rounded-md' onClick={save}>
              Save permissions
            </Button>
          </div>
        </div>
      </Fold>
    </AccountPanel>
  );
}
