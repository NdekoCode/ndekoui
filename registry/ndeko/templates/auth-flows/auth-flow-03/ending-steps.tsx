'use client';

import {
  CheckIcon,
  CircleIcon,
  LoaderCircleIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Swap } from '@/registry/ndeko/ui/chat-motion';
import { CopyButton } from '@/registry/ndeko/ui/copy-button';
import { StatusOrb } from '@/registry/ndeko/ui/status-orb';

import { ADDRESS_HOST, TASKS, filledCountOf } from './data';
import { StepTitle } from './parts';
import { slugOf } from './rules';
import type { Session } from './session';

type TaskState = 'done' | 'running' | 'waiting';

const TASK_GLYPHS: Record<TaskState, React.ReactNode> = {
  done: <CheckIcon className='text-success-foreground size-4' />,
  running: (
    <LoaderCircleIcon className='text-primary-ink size-4 animate-spin' />
  ),
  waiting: <CircleIcon className='size-4 opacity-50' />,
};

const TASK_TONES: Record<TaskState, string> = {
  done: 'text-foreground',
  running: 'text-foreground',
  waiting: 'text-muted-foreground',
};

function taskStateOf(index: number, done: number): TaskState {
  if (index < done) {
    return 'done';
  }
  if (index === done) {
    return 'running';
  }
  return 'waiting';
}

function doneLineOf(session: Session) {
  if (session.way === 'join') {
    return 'The team knows you are here.';
  }
  const count = filledCountOf(session.invites);
  if (count === 0) {
    return 'Nobody is invited yet. You can do it from the member list.';
  }
  if (count === 1) {
    return '1 invitation is on its way.';
  }
  return `${count} invitations are on their way.`;
}

type StepProps = {
  session: Session;
};

export function PreparingStep({ session }: StepProps) {
  const tasks = TASKS[session.way];
  const done = session.doneTasks;
  const share = Math.floor((done * 100) / tasks.length);

  return (
    <>
      <StepTitle title='Getting things ready' takesFocus>
        This takes a few seconds.
      </StepTitle>
      <div
        role='progressbar'
        aria-label='Workspace setup'
        aria-valuemin={0}
        aria-valuemax={tasks.length}
        aria-valuenow={done}
        className='bg-foreground/[0.08] h-1.5 overflow-hidden rounded-full'
      >
        <span
          className='bg-primary block h-full w-full origin-left rounded-full transition-[scale] duration-500 ease-(--ease-out-strong) motion-reduce:transition-none'
          style={{ scale: `${share}% 1` }}
        />
      </div>
      <ul className='bg-card hairline-ring ring-border rounded-xl px-4 py-2'>
        {tasks.map((task, index) => {
          const state = taskStateOf(index, done);
          return (
            <li
              key={task}
              className={cn(
                'flex items-center gap-3 py-2.5 text-[13px] transition-colors duration-200',
                TASK_TONES[state]
              )}
            >
              <Swap swapKey={state}>{TASK_GLYPHS[state]}</Swap>
              {task}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function DoneStep({ session }: StepProps) {
  const name = session.organisationName;
  const address = `${slugOf(name)}.${ADDRESS_HOST}`;

  return (
    <>
      <StatusOrb tone='success' />
      <StepTitle title={`${name} is open`} takesFocus>
        {doneLineOf(session)}
      </StepTitle>
      <div className='bg-foreground/[0.04] flex items-center gap-2 rounded-lg py-1.5 pr-2 pl-3'>
        <span className='min-w-0 flex-1 truncate text-[13px]'>{address}</span>
        <CopyButton text={address} label='Copy the address' />
      </div>
      <Button
        variant='outline'
        size='lg'
        className='w-full'
        onClick={session.restart}
      >
        Set up another organisation
      </Button>
    </>
  );
}
