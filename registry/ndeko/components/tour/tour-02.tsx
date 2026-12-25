'use client';

import { useState } from 'react';

import {
  CheckIcon,
  ChevronDownIcon,
  ListChecksIcon,
  UndoIcon,
  XIcon,
} from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { Fold } from '@/registry/ndeko/ui/chat-motion';

const TASKS = [
  {
    title: 'Name your shop',
    text: 'It appears on the receipts and on the van.',
    action: 'Name the shop',
    minutes: 1,
  },
  {
    title: 'Add your first loaf',
    text: 'A photo, a price and the days you bake it.',
    action: 'Add a loaf',
    minutes: 3,
  },
  {
    title: 'Set the opening hours',
    text: 'Customers can only order for the days you are open.',
    action: 'Set the hours',
    minutes: 2,
  },
  {
    title: 'Invite a baker',
    text: 'They see the list for the night, and nothing about money.',
    action: 'Send an invitation',
    minutes: 1,
  },
  {
    title: 'Take a test order',
    text: 'Buy one loaf from yourself. It costs nothing and is never baked.',
    action: 'Order a loaf',
    minutes: 2,
  },
];

const RING_LENGTH = 100.53;

const FIRST_DONE = [0];

const CARD =
  'bg-card hairline-ring ring-border flex w-full min-w-0 max-w-md flex-col overflow-hidden rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

const HEAD =
  'focus-visible:inset-ring-ring/40 flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 text-left text-[13px] outline-none focus-visible:inset-ring-2';

const MARK =
  'hairline-ring ring-foreground/25 data-done:bg-success/15 data-done:text-success-foreground data-done:ring-transparent flex size-5 shrink-0 items-center justify-center rounded-full transition-colors duration-200';

function messageOf(done: readonly number[]) {
  if (done.length === TASKS.length) {
    return 'Your shop is ready to open';
  }
  let minutes = 0;
  TASKS.forEach((task, index) => {
    if (!done.includes(index)) {
      minutes += task.minutes;
    }
  });
  return `About ${countOf(minutes, 'minute')} left`;
}

function firstWaitingOf(done: readonly number[]) {
  const waiting = TASKS.findIndex((_, index) => !done.includes(index));
  if (waiting < 0) {
    return null;
  }
  return waiting;
}

function ringStyleOf(count: number) {
  const share = count / TASKS.length;
  const hidden = RING_LENGTH * (1 - share);
  return {
    strokeDasharray: RING_LENGTH,
    strokeDashoffset: hidden.toFixed(2),
  };
}

function presentIf(isPresent: boolean) {
  if (isPresent) {
    return '';
  }
  return undefined;
}

function titleClassOf(isDone: boolean) {
  if (isDone) {
    return 'min-w-0 flex-1 text-muted-foreground';
  }
  return 'min-w-0 flex-1 font-medium';
}

type TaskRowProps = {
  task: (typeof TASKS)[number];
  isDone: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onFinish: () => void;
  onUndo: () => void;
};

function TaskRow({
  task,
  isDone,
  isOpen,
  onToggle,
  onFinish,
  onUndo,
}: TaskRowProps) {
  return (
    <li className='hairline-b border-border last:border-b-0'>
      <button
        type='button'
        aria-expanded={isOpen}
        className={HEAD}
        onClick={onToggle}
      >
        <span data-done={presentIf(isDone)} className={MARK}>
          {isDone && <CheckIcon className='size-3' />}
        </span>
        <span className={titleClassOf(isDone)}>{task.title}</span>
        <ChevronDownIcon className='text-muted-foreground size-4 transition-transform duration-200 in-aria-expanded:rotate-180 motion-reduce:transition-none' />
      </button>
      <Fold open={isOpen}>
        <div className='flex flex-col items-start gap-3 pr-4 pb-4 pl-12'>
          <p className='text-muted-foreground text-[13px] text-pretty'>
            {task.text}
          </p>
          {isDone ? (
            <Button
              variant='ghost'
              size='sm'
              className='-ml-2'
              onClick={onUndo}
            >
              <UndoIcon />
              Mark as not done
            </Button>
          ) : (
            <Button size='sm' onClick={onFinish}>
              {task.action}
            </Button>
          )}
        </div>
      </Fold>
    </li>
  );
}

export default function Tour02() {
  const [done, setDone] = useState(FIRST_DONE);
  const [open, setOpen] = useState<number | null>(1);
  const [isHidden, setIsHidden] = useState(false);

  function toggle(index: number) {
    if (open === index) {
      setOpen(null);
      return;
    }
    setOpen(index);
  }

  function finish(index: number) {
    const next = [...done, index];
    setDone(next);
    setOpen(firstWaitingOf(next));
  }

  function undo(index: number) {
    setDone(done.filter((kept) => kept !== index));
  }

  return (
    <section
      aria-label='Getting started'
      className='flex w-full max-w-md flex-col gap-2'
    >
      {isHidden ? (
        <Button
          variant='outline'
          className='mx-auto'
          onClick={() => setIsHidden(false)}
        >
          <ListChecksIcon />
          Show the checklist
        </Button>
      ) : (
        <div className={CARD}>
          <header className='hairline-b border-border flex items-center gap-3 p-4'>
            <svg
              aria-hidden='true'
              viewBox='0 0 40 40'
              className='size-10 shrink-0 -rotate-90'
            >
              <circle
                cx='20'
                cy='20'
                r='16'
                fill='none'
                strokeWidth='4'
                className='stroke-foreground/10'
              />
              <circle
                cx='20'
                cy='20'
                r='16'
                fill='none'
                strokeWidth='4'
                strokeLinecap='round'
                className='stroke-primary transition-[stroke-dashoffset] duration-300 ease-(--ease-out-strong) motion-reduce:transition-none'
                style={ringStyleOf(done.length)}
              />
            </svg>
            <div className='flex min-w-0 flex-1 flex-col'>
              <h3 className='text-sm font-semibold tabular-nums'>
                {`${done.length} of ${TASKS.length} done`}
              </h3>
              <p
                role='status'
                className='text-muted-foreground text-xs tabular-nums'
              >
                {messageOf(done)}
              </p>
            </div>
            <Button
              variant='ghost'
              size='icon-sm'
              aria-label='Hide the checklist'
              onClick={() => setIsHidden(true)}
            >
              <XIcon />
            </Button>
          </header>
          <ol className='flex flex-col'>
            {TASKS.map((task, index) => (
              <TaskRow
                key={task.title}
                task={task}
                isDone={done.includes(index)}
                isOpen={open === index}
                onToggle={() => toggle(index)}
                onFinish={() => finish(index)}
                onUndo={() => undo(index)}
              />
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
