'use client';

import { useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import {
  LaptopIcon,
  LoaderCircleIcon,
  LogOutIcon,
  MonitorIcon,
  SmartphoneIcon,
  TabletIcon,
  type Icon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { countOf } from '@/registry/ndeko/lib/words';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';

import {
  AccountPanel,
  ICON_TILE,
  ROW,
  RowText,
  glyph,
} from './_parts/account-kit';

const REVOKE_MS = 900;

type Access = 'open' | 'revoking' | 'revoked';

type Session = {
  icon: Icon;
  name: string;
  line: string;
  access: Access;
};

const FIRST_SESSIONS: Session[] = [
  {
    icon: MonitorIcon,
    name: 'Desktop app on Windows',
    line: 'Porto, Portugal. Active 20 minutes ago',
    access: 'open',
  },
  {
    icon: SmartphoneIcon,
    name: 'Halden on a phone',
    line: 'Porto, Portugal. Active yesterday',
    access: 'open',
  },
  {
    icon: TabletIcon,
    name: 'Browser on a tablet',
    line: 'Lisbon, Portugal. Active on 14 December',
    access: 'open',
  },
  {
    icon: LaptopIcon,
    name: 'Browser on an old laptop',
    line: 'Ghent, Belgium. Active on 2 November',
    access: 'open',
  },
];

function moved(sessions: Session[], from: Access, to: Access) {
  return sessions.map((session) => {
    if (session.access === from) {
      return { ...session, access: to };
    }
    return session;
  });
}

function withRevoking(sessions: Session[], name: string) {
  return sessions.map((session): Session => {
    if (session.name === name) {
      return { ...session, access: 'revoking' };
    }
    return session;
  });
}

function summaryOf(openCount: number) {
  if (openCount === 0) {
    return 'Only this device is signed in';
  }
  const others = countOf(openCount, 'other device');
  return `This device and ${others}`;
}

function adviceOf(openCount: number) {
  if (openCount === 0) {
    return 'Every other device has to sign in again.';
  }
  return 'If you do not recognise a device, sign it out and change your password.';
}

type SessionRowProps = {
  session: Session;
  onRevoke: () => void;
};

function SessionRow({ session, onRevoke }: SessionRowProps) {
  const { icon, name, line, access } = session;
  const isRevoking = access === 'revoking';

  return (
    <li>
      <Fold open={access !== 'revoked'}>
        <div className={ROW}>
          <span className={ICON_TILE}>{glyph(icon, 'size-4')}</span>
          <RowText title={name} line={line} />
          <Button
            variant='outline'
            size='sm'
            className='rounded-md'
            disabled={isRevoking}
            aria-label={`Sign out ${name}`}
            onClick={onRevoke}
          >
            {isRevoking && (
              <LoaderCircleIcon className='size-3.5 animate-spin' />
            )}
            Sign out
          </Button>
        </div>
      </Fold>
    </li>
  );
}

export default function AuthKit33() {
  const [sessions, setSessions] = useState(FIRST_SESSIONS);
  const { schedule } = useTimeouts();
  const signedIn = sessions.filter(({ access }) => access !== 'revoked');
  const openCount = signedIn.length;
  const isBusy = sessions.some(({ access }) => access === 'revoking');

  function settle() {
    setSessions((current) => moved(current, 'revoking', 'revoked'));
  }

  function revoke(name: string) {
    setSessions((current) => withRevoking(current, name));
    schedule(settle, REVOKE_MS);
  }

  function revokeAll() {
    setSessions((current) => moved(current, 'open', 'revoking'));
    schedule(settle, REVOKE_MS);
  }

  return (
    <AccountPanel
      className='max-w-xl'
      title='Active devices'
      line={summaryOf(openCount)}
      action={
        openCount > 0 && (
          <Button
            variant='secondary'
            size='sm'
            className='rounded-md'
            disabled={isBusy}
            onClick={revokeAll}
          >
            <LogOutIcon className='size-3.5' />
            Sign out everywhere else
          </Button>
        )
      }
    >
      <div className={cn(ROW, 'bg-primary/[0.05]')}>
        <span className={ICON_TILE}>
          <LaptopIcon />
        </span>
        <RowText
          title='Browser on a laptop'
          line='Porto, Portugal. Active now'
        />
        <Badge variant='success'>This device</Badge>
      </div>
      <ul className='flex flex-col'>
        {sessions.map((session) => (
          <SessionRow
            key={session.name}
            session={session}
            onRevoke={() => revoke(session.name)}
          />
        ))}
      </ul>
      <p
        aria-live='polite'
        className='text-muted-foreground px-4 py-3 text-xs text-pretty sm:px-5'
      >
        {adviceOf(openCount)}
      </p>
    </AccountPanel>
  );
}
