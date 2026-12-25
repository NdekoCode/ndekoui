'use client';

import { useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import { GlobeIcon, RefreshCwIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { SwapLabel } from '@/registry/ndeko/ui/auth-card';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { StatusOrb, type StatusOrbTone } from '@/registry/ndeko/ui/status-orb';
import { Switch } from '@/registry/ndeko/ui/switch';

import { ENTER, ICON_TILE } from './_parts/account-kit';

const CHECK_MS = 1600;

const DOMAIN = 'fernhollow.example';

const SHELL =
  'bg-foreground/[0.03] hairline-ring ring-border flex w-full min-w-0 max-w-xl flex-col rounded-2xl p-1 text-[13px]';

const CARD =
  'bg-card hairline-ring ring-border flex flex-col rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const RECORD = [
  { label: 'Type', value: 'TXT' },
  { label: 'Name', value: '_halden' },
  { label: 'Value', value: 'halden-verify=q7m2x9fk4td1' },
];

type Check = 'waiting' | 'checking' | 'missing' | 'verified';

type CheckWords = {
  tone: StatusOrbTone;
  title: string;
  line: string;
};

const CHECK_WORDS: Record<Check, CheckWords> = {
  waiting: {
    tone: 'neutral',
    title: 'Waiting for the record',
    line: 'Add it at your DNS provider, then check',
  },
  checking: {
    tone: 'loading',
    title: 'Looking for the record',
    line: 'Asking the name servers of your domain',
  },
  missing: {
    tone: 'warning',
    title: 'No record found yet',
    line: 'A new record can take up to an hour to appear. We also check on our own.',
  },
  verified: {
    tone: 'success',
    title: 'Domain verified',
    line: 'Keep the record in place. We check it again every week.',
  },
};

function actionOf(check: Check) {
  if (check === 'missing') {
    return 'Check again';
  }
  return 'Check the record';
}

function resultOf(attempts: number): Check {
  if (attempts > 1) {
    return 'verified';
  }
  return 'missing';
}

function spinOf(isChecking: boolean) {
  if (isChecking) {
    return 'size-4 animate-spin';
  }
  return 'size-4';
}

function RecordTable() {
  return (
    <dl className='bg-foreground/[0.03] mx-4 flex flex-col rounded-lg py-1 sm:mx-5'>
      {RECORD.map(({ label, value }) => (
        <div key={label} className='flex min-h-9 items-center gap-3 ps-3 pe-1'>
          <dt className='text-muted-foreground w-12 shrink-0 text-xs'>
            {label}
          </dt>
          <dd className='flex min-w-0 flex-1 items-center gap-3 font-mono text-xs'>
            <span title={value} className='min-w-0 flex-1 truncate'>
              {value}
            </span>
            <CopyButton text={value} label={`Copy ${label}`} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function AuthKit37() {
  const [check, setCheck] = useState<Check>('waiting');
  const [attempts, setAttempts] = useState(0);
  const [canJoin, setCanJoin] = useState(true);
  const { schedule } = useTimeouts();
  const { tone, title, line } = CHECK_WORDS[check];
  const isChecking = check === 'checking';
  const isVerified = check === 'verified';

  function start() {
    const nextAttempts = attempts + 1;
    const result = resultOf(nextAttempts);
    setAttempts(nextAttempts);
    setCheck('checking');
    schedule(() => setCheck(result), CHECK_MS);
  }

  function remove() {
    setAttempts(0);
    setCheck('waiting');
  }

  return (
    <section aria-label='Domain verification' className={SHELL}>
      <div className={CARD}>
        <header className='flex items-center gap-3 px-4 pt-4 pb-3 sm:px-5'>
          <span className={ICON_TILE}>
            <GlobeIcon />
          </span>
          <div className='flex min-w-0 flex-1 flex-col'>
            <h2 className='truncate text-sm font-medium'>{DOMAIN}</h2>
            <p className='text-muted-foreground truncate text-xs'>
              Added today by Ines Valcourt
            </p>
          </div>
          {isVerified && <Badge variant='success'>Verified</Badge>}
          {!isVerified && <Badge variant='secondary'>Not verified</Badge>}
        </header>
        {isVerified && (
          <label
            className={cn(
              'bg-foreground/[0.03] mx-4 mb-4 flex cursor-pointer items-center justify-between gap-4 rounded-lg p-3 sm:mx-5',
              ENTER
            )}
          >
            <span className='flex min-w-0 flex-col gap-0.5'>
              <span className='font-medium'>
                Let colleagues join on their own
              </span>
              <span className='text-muted-foreground text-xs text-pretty'>
                Anyone with an email at {DOMAIN} becomes a member
              </span>
            </span>
            <Switch checked={canJoin} onCheckedChange={setCanJoin} />
          </label>
        )}
        {!isVerified && (
          <>
            <p className='text-muted-foreground px-4 pb-3 text-pretty sm:px-5'>
              Add this record where you manage your domain. It proves the domain
              is yours and changes nothing else.
            </p>
            <RecordTable />
            <div className='flex justify-end p-4 sm:px-5'>
              <Button disabled={isChecking} onClick={start}>
                <RefreshCwIcon className={spinOf(isChecking)} />
                {actionOf(check)}
              </Button>
            </div>
          </>
        )}
      </div>
      <div role='status' className='flex items-start gap-3 px-4 py-3'>
        <StatusOrb tone={tone} />
        <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <span className='font-medium'>
            <SwapLabel text={title} />
          </span>
          <span className='text-muted-foreground text-xs text-pretty'>
            {line}
          </span>
        </div>
        {isVerified && (
          <Button variant='ghost' onClick={remove}>
            Remove
          </Button>
        )}
      </div>
    </section>
  );
}
