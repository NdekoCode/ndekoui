'use client';

import { useId, useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  PauseIcon,
  PlayIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/registry/ndeko/ui/select';
import { StatusOrb, type StatusOrbTone } from '@/registry/ndeko/ui/status-orb';

import {
  ASSIGNABLE_ROLES,
  AccountPanel,
  PANEL_FOOT,
  ROLE_LABELS,
  ROW,
  RowText,
  type OrgRole,
} from './_parts/account-kit';

const SYNC_MS = 1700;

type GroupRole = OrgRole | 'none';

type Group = {
  name: string;
  people: number;
  role: GroupRole;
};

const FIRST_GROUPS: Group[] = [
  { name: 'Design and research', people: 8, role: 'member' },
  { name: 'IT administrators', people: 2, role: 'admin' },
  { name: 'Accounting', people: 1, role: 'viewer' },
  { name: 'Freelancers and external partners', people: 5, role: 'none' },
];

const ROLE_ITEMS: Record<GroupRole, string> = {
  none: 'No access',
  ...ROLE_LABELS,
};

const ROLE_OPTIONS: GroupRole[] = ['none', ...ASSIGNABLE_ROLES];

const SKIPPED = [
  { name: 'Juno Hask', reason: 'No email in the directory' },
  { name: 'Lena Marsh', reason: 'Same email as Priya Sandhill' },
];

type SyncState = 'idle' | 'running' | 'fresh' | 'paused';

type SyncWords = {
  tone: StatusOrbTone;
  title: string;
  line: string;
};

const SYNC_WORDS: Record<SyncState, SyncWords> = {
  idle: {
    tone: 'success',
    title: 'In sync',
    line: 'Last run 14 minutes ago, next one in 46 minutes',
  },
  running: {
    tone: 'loading',
    title: 'Syncing now',
    line: 'Reading groups and people from your directory',
  },
  fresh: {
    tone: 'success',
    title: 'In sync',
    line: 'Last run just now, next one in an hour',
  },
  paused: {
    tone: 'neutral',
    title: 'Sync is paused',
    line: 'People who leave your company keep their access here',
  },
};

function peopleIn(groups: Group[]) {
  let people = 0;
  for (const group of groups) {
    people += group.people;
  }
  return people;
}

function syncIconClassOf(isRunning: boolean) {
  if (isRunning) {
    return 'size-3.5 animate-spin';
  }
  return 'size-3.5';
}

type GroupRowProps = {
  group: Group;
  onRole: (role: GroupRole) => void;
};

function GroupRow({ group, onRole }: GroupRowProps) {
  const { name, people, role } = group;

  return (
    <li className={ROW}>
      <RowText title={name} line={countOf(people, 'person', 'people')} />
      <Select
        items={ROLE_ITEMS}
        value={role}
        onValueChange={(picked) => onRole(picked ?? 'none')}
      >
        <SelectTrigger
          size='sm'
          aria-label={`Role for ${name}`}
          className='w-30 shrink-0'
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align='end'>
          {ROLE_OPTIONS.map((option) => (
            <SelectItem key={option} value={option}>
              {ROLE_ITEMS[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </li>
  );
}

export default function AuthKit39() {
  const [sync, setSync] = useState<SyncState>('idle');
  const [groups, setGroups] = useState(FIRST_GROUPS);
  const [showsSkipped, setShowsSkipped] = useState(false);
  const { schedule, clearAll } = useTimeouts();
  const skippedId = useId();
  const { tone, title, line } = SYNC_WORDS[sync];
  const mapped = groups.filter((group) => group.role !== 'none');
  const unmappedCount = groups.length - mapped.length;
  const isPaused = sync === 'paused';
  const isRunning = sync === 'running';

  function run() {
    setSync('running');
    schedule(() => setSync('fresh'), SYNC_MS);
  }

  function pause() {
    clearAll();
    setSync('paused');
  }

  function changeRole(name: string, role: GroupRole) {
    const next = groups.map((group) => {
      if (group.name === name) {
        return { ...group, role };
      }
      return group;
    });
    setGroups(next);
  }

  return (
    <AccountPanel
      className='max-w-2xl'
      title='Directory sync'
      line='People and roles follow the groups of your company directory'
    >
      <div className='bg-foreground/[0.03] mx-4 mb-3 flex flex-wrap items-center gap-3 rounded-lg p-3 sm:mx-5'>
        <div
          role='status'
          className='flex min-w-0 flex-1 basis-56 items-start gap-3'
        >
          <StatusOrb tone={tone} />
          <RowText title={title} line={line} />
        </div>
        <div className='flex gap-1.5'>
          {isPaused && (
            <Button variant='ghost' size='sm' onClick={run}>
              <PlayIcon className='size-3.5' />
              Resume
            </Button>
          )}
          {!isPaused && (
            <>
              <Button variant='ghost' size='sm' onClick={pause}>
                <PauseIcon className='size-3.5' />
                Pause
              </Button>
              <Button
                variant='outline'
                size='sm'
                className='rounded-md'
                disabled={isRunning}
                onClick={run}
              >
                <RefreshCwIcon className={syncIconClassOf(isRunning)} />
                Sync now
              </Button>
            </>
          )}
        </div>
      </div>
      <ul className='hairline-divide-y divide-border flex flex-col'>
        {groups.map((group) => (
          <GroupRow
            key={group.name}
            group={group}
            onRole={(role) => changeRole(group.name, role)}
          />
        ))}
      </ul>
      <Fold open={unmappedCount > 0}>
        <p
          role='status'
          className='text-warning-foreground flex items-start gap-2 px-4 py-3 text-xs text-pretty sm:px-5'
        >
          <TriangleAlertIcon className='size-4 shrink-0' />
          {countOf(unmappedCount, 'group has', 'groups have')} no role. Those
          people cannot sign in.
        </p>
      </Fold>
      <Fold id={skippedId} open={showsSkipped}>
        <ul className='bg-foreground/[0.03] mx-4 mb-3 flex flex-col gap-3 rounded-lg p-3 sm:mx-5'>
          {SKIPPED.map(({ name, reason }) => (
            <li key={name} className='flex items-center gap-3'>
              <Avatar seed={name} className='size-7' />
              <RowText title={name} line={reason} />
            </li>
          ))}
        </ul>
      </Fold>
      <div className={PANEL_FOOT}>
        <span className='tabular-nums'>
          {countOf(
            peopleIn(mapped),
            'person with access',
            'people with access'
          )}
        </span>
        <Button
          variant='ghost'
          size='sm'
          aria-expanded={showsSkipped}
          aria-controls={skippedId}
          onClick={() => setShowsSkipped(!showsSkipped)}
        >
          {showsSkipped && 'Hide the 2 people skipped'}
          {!showsSkipped && 'See the 2 people skipped'}
        </Button>
      </div>
    </AccountPanel>
  );
}
