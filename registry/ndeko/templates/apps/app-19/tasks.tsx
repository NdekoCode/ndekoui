'use client';

import { PlusIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { ANYTHING } from './data';
import { RunMark } from './marks';
import {
  progressTextOf,
  RUN_LABELS,
  shareStyleOf,
  waitingTextOf,
  withRequest,
  withSelected,
  type DeskProps,
  type Run,
} from './model';

const ROW =
  'focus-visible:ring-ring/25 flex w-full cursor-pointer items-start gap-3 rounded-lg p-2.5 text-left outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-inset';

const BAR =
  'bg-primary block h-full origin-left rounded-full transition-transform duration-300 ease-(--ease-out-strong) motion-reduce:transition-none';

function rowLookOf(isSelected: boolean) {
  if (isSelected) {
    return 'bg-foreground/[0.07]';
  }
  return 'hover:bg-foreground/[0.03]';
}

type TaskRowProps = {
  run: Run;
  isSelected: boolean;
  onSelect: () => void;
};

function TaskRow({ run, isSelected, onSelect }: TaskRowProps) {
  const isMoving = run.state === 'running';

  return (
    <li className='transition-[opacity,translate] duration-200 motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0'>
      <button
        type='button'
        aria-pressed={isSelected}
        onClick={onSelect}
        className={cn(ROW, rowLookOf(isSelected))}
      >
        <RunMark state={run.state} />
        <span className='min-w-0 flex-1'>
          <span className='line-clamp-2 text-[13px] font-medium'>
            {run.title}
          </span>
          <span className='text-muted-foreground mt-0.5 block truncate text-xs tabular-nums'>
            {RUN_LABELS[run.state]}, {progressTextOf(run)}
          </span>
          {isMoving && (
            <span
              aria-hidden='true'
              className='bg-foreground/10 mt-2 block h-1 overflow-hidden rounded-full'
            >
              <span className={BAR} style={shareStyleOf(run)} />
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

function keepKeys(event: React.KeyboardEvent) {
  event.stopPropagation();
}

export function Tasks({ desk, setDesk }: DeskProps) {
  const { runs, selected, request } = desk;
  const isBlank = request.trim() === '';

  function ask(event: React.FormEvent) {
    event.preventDefault();
    setDesk((current) => withRequest(current, ANYTHING));
  }

  function changeRequest(next: string) {
    setDesk((current) => ({ ...current, request: next }));
  }

  function select(id: number) {
    setDesk((current) => withSelected(current, id));
  }

  return (
    <div className='flex h-full min-h-0 flex-col gap-3 p-3'>
      <div className='px-1'>
        <h1 className='text-sm font-semibold'>Tasks</h1>
        <p className='text-muted-foreground text-xs'>{waitingTextOf(desk)}</p>
      </div>
      <form onSubmit={ask} onKeyDown={keepKeys} className='flex gap-1.5'>
        <Input
          aria-label='Ask for something'
          placeholder='Ask for something'
          autoComplete='off'
          value={request}
          onValueChange={changeRequest}
        />
        <Button
          type='submit'
          variant='outline'
          size='icon'
          disabled={isBlank}
          aria-label='Start this task'
        >
          <PlusIcon />
        </Button>
      </form>
      <ul
        aria-label='Tasks'
        className='flex min-h-0 flex-1 flex-col gap-px overflow-y-auto'
      >
        {runs.map((run) => (
          <TaskRow
            key={run.id}
            run={run}
            isSelected={run.id === selected}
            onSelect={() => select(run.id)}
          />
        ))}
      </ul>
    </div>
  );
}
