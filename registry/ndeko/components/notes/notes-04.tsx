'use client';

import { useState } from 'react';

import { ChevronRightIcon, PlusIcon, XIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/registry/ndeko/ui/collapsible';
import { Progress } from '@/registry/ndeko/ui/progress';

import { CARD, ENTER } from './_parts/library';

const ROW =
  'group flex min-h-9 items-center gap-2.5 rounded-md px-2 transition-colors duration-150 hover:bg-foreground/[0.03]';

const TASK_TEXT =
  'min-w-0 flex-1 bg-transparent py-1.5 text-[13px] outline-none data-done:text-muted-foreground data-done:line-through';

const REMOVE =
  'text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100';

const FOLD =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring/25 flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs tabular-nums outline-none transition-colors focus-visible:ring-[3px] [&_svg]:size-3.5 [&_svg]:transition-transform [&_svg]:duration-150 data-panel-open:[&_svg]:rotate-90';

type Task = {
  id: number;
  text: string;
  isDone: boolean;
};

const FIRST_TASKS: readonly Task[] = [
  { id: 1, text: 'Passports and the printed tickets', isDone: true },
  { id: 2, text: 'Charger, the long cable', isDone: false },
  { id: 3, text: 'Rain jacket', isDone: false },
  { id: 4, text: 'Snacks for the train', isDone: true },
  { id: 5, text: 'Leave the spare key with Mira', isDone: false },
];

type TaskListProps = {
  tasks: readonly Task[];
  onChange: (task: Task) => void;
  onRemove: (task: Task) => void;
};

function TaskList({ tasks, onChange, onRemove }: TaskListProps) {
  return (
    <ul className='flex flex-col'>
      {tasks.map((task) => (
        <li key={task.id} className={cn(ROW, ENTER)}>
          <Checkbox
            checked={task.isDone}
            aria-label={`Done: ${task.text}`}
            onCheckedChange={(isDone) => onChange({ ...task, isDone })}
          />
          <input
            className={TASK_TEXT}
            data-done={task.isDone || undefined}
            aria-label='Item text'
            value={task.text}
            onChange={(event) =>
              onChange({ ...task, text: event.target.value })
            }
          />
          <Button
            variant='ghost'
            size='icon-sm'
            className={REMOVE}
            aria-label={`Remove ${task.text}`}
            onClick={() => onRemove(task)}
          >
            <XIcon />
          </Button>
        </li>
      ))}
    </ul>
  );
}

export default function Notes04() {
  const [tasks, setTasks] = useState(FIRST_TASKS);
  const [draft, setDraft] = useState('');
  const openTasks = tasks.filter((task) => !task.isDone);
  const doneTasks = tasks.filter((task) => task.isDone);
  const total = tasks.length;
  const done = doneTasks.length;
  const hasDone = done > 0;
  const isFinished = hasDone && openTasks.length === 0;
  const newText = draft.trim();

  function change(changed: Task) {
    const next = tasks.map((task) => {
      if (task.id === changed.id) {
        return changed;
      }
      return task;
    });
    setTasks(next);
  }

  function remove(removed: Task) {
    setTasks(tasks.filter((task) => task !== removed));
  }

  function add(event: React.FormEvent) {
    event.preventDefault();
    setDraft('');
    if (newText === '') {
      return;
    }
    const ids = tasks.map((task) => task.id);
    const id = Math.max(0, ...ids) + 1;
    setTasks([...tasks, { id, text: newText, isDone: false }]);
  }

  return (
    <section
      aria-label='Checklist note'
      className={cn(CARD, 'flex w-full max-w-sm flex-col gap-3 p-3')}
    >
      <header className='flex flex-col gap-2.5 px-2 pt-2'>
        <div className='flex items-baseline justify-between gap-3'>
          <h3 className='truncate text-sm font-medium'>Weekend in the hills</h3>
          <span className='text-muted-foreground text-xs tabular-nums'>
            {done} of {total}
          </span>
        </div>
        <Progress
          value={done}
          max={Math.max(total, 1)}
          aria-label='Items done'
        />
      </header>
      <TaskList tasks={openTasks} onChange={change} onRemove={remove} />
      {total === 0 && (
        <p className='text-muted-foreground px-2 text-[13px]'>
          Nothing on the list yet. Add the first item below.
        </p>
      )}
      {isFinished && (
        <p
          role='status'
          className={cn(ENTER, 'text-success-foreground px-2 text-[13px]')}
        >
          Everything is packed.
        </p>
      )}
      <form onSubmit={add} className='flex items-center gap-2.5 px-2'>
        <PlusIcon className='text-muted-foreground size-4 shrink-0' />
        <input
          className='placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent py-1.5 text-[13px] outline-none'
          aria-label='New item'
          placeholder='Add an item'
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <Button
          type='submit'
          variant='secondary'
          size='sm'
          disabled={newText === ''}
        >
          Add
        </Button>
      </form>
      {hasDone && (
        <Collapsible defaultOpen>
          <div className='flex items-center justify-between'>
            <CollapsibleTrigger className={FOLD}>
              <ChevronRightIcon />
              Done, {done}
            </CollapsibleTrigger>
            <Button
              variant='ghost'
              size='sm'
              className='text-muted-foreground'
              onClick={() => setTasks(openTasks)}
            >
              Clear done
            </Button>
          </div>
          <CollapsibleContent>
            <TaskList tasks={doneTasks} onChange={change} onRemove={remove} />
          </CollapsibleContent>
        </Collapsible>
      )}
    </section>
  );
}
