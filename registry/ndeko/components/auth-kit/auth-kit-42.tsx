'use client';

import { useState } from 'react';

import { useTimeouts } from '@/registry/ndeko/hooks/use-timeouts';
import { EyeIcon, LogInIcon, PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { clockOf, useCountdown } from '@/registry/ndeko/ui/auth-card';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Badge } from '@/registry/ndeko/ui/badge';
import { Button } from '@/registry/ndeko/ui/button';
import { LiveRegion } from '@/registry/ndeko/ui/live-region';
import { MorphButton, type MorphState } from '@/registry/ndeko/ui/morph-button';

import { ENTER, PANEL_FOOT, ROW, RowText } from './_parts/account-kit';

const START_MS = 1000;

const SESSION_SECONDS = 30 * 60;

const EXTENSION_SECONDS = 10 * 60;

const LONGEST_SECONDS = 60 * 60;

const NEARLY_OVER = 2 * 60;

const PERSON = 'Priya Sandhill';

const SHELL =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-3xl flex-col overflow-hidden rounded-xl text-[13px]';

const BANNER =
  'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 transition-colors duration-200';

const PROJECTS = [
  { title: 'Spring catalogue', line: 'Edited by Priya yesterday' },
  {
    title: 'Packaging for the tea range',
    line: 'Edited by Priya on 18 December',
  },
  { title: 'Shop window, January', line: 'Shared with 4 people' },
];

const START_LABELS: Record<MorphState, string> = {
  idle: 'View as Priya',
  busy: 'Opening',
  done: 'Open',
};

function bannerToneOf(seconds: number) {
  if (seconds === 0) {
    return 'bg-foreground/[0.04]';
  }
  if (seconds <= NEARLY_OVER) {
    return 'bg-destructive/10';
  }
  return 'bg-warning/15';
}

function announcementOf(seconds: number) {
  if (seconds === 0) {
    return 'The session has ended';
  }
  if (seconds === NEARLY_OVER) {
    return 'Two minutes left';
  }
  return '';
}

function morphOf(isStarting: boolean): MorphState {
  if (isStarting) {
    return 'busy';
  }
  return 'idle';
}

function PageAsPerson() {
  return (
    <div className={cn('flex flex-col gap-3 p-4 sm:p-6', ENTER)}>
      <div className='flex items-center gap-2.5'>
        <Avatar seed={PERSON} className='size-7' />
        <h2 className='text-sm font-medium'>Projects of {PERSON}</h2>
      </div>
      <ul className='bg-card hairline-ring ring-border hairline-divide-y divide-border flex flex-col rounded-xl'>
        {PROJECTS.map(({ title, line }) => (
          <li key={title} className={ROW}>
            <RowText title={title} line={line} />
            <Badge variant='secondary'>Read only</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AuthKit42() {
  const [seconds, setSeconds] = useCountdown(SESSION_SECONDS);
  const [isStarting, setIsStarting] = useState(false);
  const { schedule } = useTimeouts();
  const isViewing = seconds > 0;
  const isLongest = seconds > LONGEST_SECONDS - EXTENSION_SECONDS;

  function start() {
    setIsStarting(true);
    schedule(() => {
      setIsStarting(false);
      setSeconds(SESSION_SECONDS);
    }, START_MS);
  }

  function extend() {
    const longer = seconds + EXTENSION_SECONDS;
    setSeconds(Math.min(longer, LONGEST_SECONDS));
  }

  return (
    <section aria-label='Viewing as another member' className={SHELL}>
      <LiveRegion message={announcementOf(seconds)} />
      <div className={cn(BANNER, bannerToneOf(seconds))}>
        {isViewing && (
          <>
            <p className='flex min-w-0 flex-1 basis-56 items-center gap-2'>
              <EyeIcon className='size-4 shrink-0' />
              <span className='min-w-0 text-pretty'>
                You see Halden as <span className='font-medium'>{PERSON}</span>
              </span>
            </p>
            <div className='flex items-center gap-1.5'>
              <span role='timer' className='me-1 font-medium tabular-nums'>
                {clockOf(seconds)} left
              </span>
              <Button
                variant='ghost'
                size='sm'
                disabled={isLongest}
                onClick={extend}
              >
                <PlusIcon className='size-3.5' />
                10 minutes
              </Button>
              <Button
                size='sm'
                className='rounded-md'
                onClick={() => setSeconds(0)}
              >
                Stop
              </Button>
            </div>
          </>
        )}
        {!isViewing && (
          <p className='text-muted-foreground text-pretty'>
            You are back in your own account
          </p>
        )}
      </div>
      {isViewing && <PageAsPerson />}
      {!isViewing && (
        <div
          className={cn('flex flex-col items-start gap-4 p-4 sm:p-6', ENTER)}
        >
          <div className='flex items-center gap-3'>
            <Avatar seed={PERSON} className='size-10' />
            <div className='flex min-w-0 flex-col gap-0.5'>
              <h2 className='text-sm font-medium'>{PERSON}</h2>
              <p className='text-muted-foreground text-xs'>
                Member, asked for help with a missing project
              </p>
            </div>
          </div>
          <MorphButton
            state={morphOf(isStarting)}
            labels={START_LABELS}
            idleIcon={<LogInIcon />}
            onClick={start}
          />
        </div>
      )}
      <p className={PANEL_FOOT}>
        Viewing lasts 30 minutes, changes nothing and is written to the audit
        log. Priya gets an email.
      </p>
    </section>
  );
}
