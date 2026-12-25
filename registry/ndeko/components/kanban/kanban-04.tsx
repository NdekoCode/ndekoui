'use client';

import { useState } from 'react';

import { CalendarIcon } from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Avatar } from '@/registry/ndeko/ui/avatar';
import { Button } from '@/registry/ndeko/ui/button';
import { Checkbox } from '@/registry/ndeko/ui/checkbox';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/registry/ndeko/ui/sheet';
import { Textarea } from '@/registry/ndeko/ui/textarea';

import { KanbanBoard, KanbanZone, LANE, LANES } from './_parts/board';
import { LaneHead } from './_parts/lane-head';
import { cardsIn, sentTo, zoneHolding, type Zone } from './_parts/moves';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-4xl flex-col gap-3 rounded-2xl p-3';

const STEP =
  'hover:bg-foreground/[0.04] flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-2 text-[13px] transition-colors duration-150';

const STEP_DONE = 'text-muted-foreground line-through';

type Step = {
  text: string;
  isDone: boolean;
};

type Task = {
  id: string;
  title: string;
  who: string;
  due: string;
  steps: Step[];
  note: string;
};

const STAGES = [
  { id: 'plan', title: 'To plan', color: 'var(--series-3)' },
  { id: 'doing', title: 'Under way', color: 'var(--series-1)' },
  { id: 'done', title: 'Done', color: 'var(--series-2)' },
];

const FIRST_TASKS: Task[] = [
  {
    id: 'open-1',
    title: 'Kiln demonstration',
    who: 'Nora Beck',
    due: '12 May',
    steps: [
      { text: 'Book the small kiln', isDone: true },
      { text: 'Ask Jon to help', isDone: true },
      { text: 'Glaze six test bowls', isDone: false },
    ],
    note: '',
  },
  {
    id: 'open-2',
    title: 'Signs for the street',
    who: 'Theo Marsh',
    due: '9 May',
    steps: [
      { text: 'Measure the gate', isDone: true },
      { text: 'Draw the arrow sign', isDone: false },
      { text: 'Print two copies', isDone: false },
    ],
    note: '',
  },
  {
    id: 'open-3',
    title: 'Clay table for children',
    who: 'Lou Ferrand',
    due: '12 May',
    steps: [
      { text: 'Order 20 kg of clay', isDone: false },
      { text: 'Find low chairs', isDone: false },
      { text: 'Cover the floor', isDone: false },
    ],
    note: '',
  },
  {
    id: 'open-4',
    title: 'Tea and cake',
    who: 'Nora Beck',
    due: '11 May',
    steps: [
      { text: 'Ask the bakery', isDone: true },
      { text: 'Count the cups', isDone: true },
    ],
    note: '',
  },
];

const FIRST_ZONES: Zone[] = [
  { id: 'plan', cards: ['open-3'] },
  { id: 'doing', cards: ['open-1', 'open-2'] },
  { id: 'done', cards: ['open-4'] },
];

function stageLabelOf(id: string) {
  return STAGES.find((stage) => stage.id === id)?.title ?? '';
}

function doneCountOf(task: Task) {
  return task.steps.filter((step) => step.isDone).length;
}

function stepsTextOf(task: Task) {
  return `${doneCountOf(task)} of ${task.steps.length} steps`;
}

function withStepToggled(task: Task, index: number): Task {
  const step = task.steps[index];
  const toggled = { ...step, isDone: !step.isDone };
  return { ...task, steps: task.steps.with(index, toggled) };
}

function TaskFace({ task }: { task: Task }) {
  return (
    <>
      <p className='font-medium text-pretty'>{task.title}</p>
      <p className='text-muted-foreground mt-1 flex items-center gap-1.5 text-xs'>
        <Avatar seed={task.who} className='size-5' />
        <span className='min-w-0 truncate'>{task.who}</span>
        <CalendarIcon className='ms-auto size-3 shrink-0' />
        <span className='shrink-0 tabular-nums'>{task.due}</span>
      </p>
    </>
  );
}

function TaskTools({ task, onOpen }: { task: Task; onOpen: () => void }) {
  const share = doneCountOf(task) / task.steps.length;

  return (
    <div className='flex items-center gap-2 ps-2.5 pe-1 pb-1'>
      <span
        aria-hidden='true'
        className='bg-foreground/10 h-1 w-10 overflow-hidden rounded-full'
      >
        <span
          style={{ transform: `scaleX(${share})` }}
          className='bg-primary block h-full origin-left transition-transform duration-200 motion-reduce:transition-none'
        />
      </span>
      <span className='text-muted-foreground text-xs tabular-nums'>
        {stepsTextOf(task)}
      </span>
      <Button
        variant='ghost'
        size='sm'
        className='ms-auto'
        aria-label={`Open ${task.title}`}
        onClick={onOpen}
      >
        Open
      </Button>
    </div>
  );
}

type TaskSheetProps = {
  task: Task;
  isFinished: boolean;
  onChange: (task: Task) => void;
  onFinish: () => void;
};

function TaskSheet({ task, isFinished, onChange, onFinish }: TaskSheetProps) {
  const isComplete = doneCountOf(task) === task.steps.length;

  return (
    <>
      <SheetHeader>
        <SheetTitle>{task.title}</SheetTitle>
        <SheetDescription>
          {`${task.who}, due ${task.due}. ${stepsTextOf(task)}.`}
        </SheetDescription>
      </SheetHeader>
      <div className='flex flex-col gap-5'>
        <ul aria-label='Steps' className='-mx-2 flex flex-col'>
          {task.steps.map((step, index) => (
            <li key={step.text}>
              <label className={STEP}>
                <Checkbox
                  checked={step.isDone}
                  onCheckedChange={() => onChange(withStepToggled(task, index))}
                />
                <span className={cn(step.isDone && STEP_DONE)}>
                  {step.text}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <label className='flex flex-col gap-1.5 text-[13px] font-medium'>
          Note
          <Textarea
            value={task.note}
            placeholder='What the next person should know'
            onChange={(event) =>
              onChange({ ...task, note: event.target.value })
            }
          />
        </label>
      </div>
      <SheetFooter>
        {isFinished && (
          <p className='text-success-foreground text-[13px]'>
            This task is in Done.
          </p>
        )}
        {!isFinished && (
          <Button disabled={!isComplete} onClick={onFinish}>
            Move to Done
          </Button>
        )}
      </SheetFooter>
    </>
  );
}

export default function Kanban04() {
  const [zones, setZones] = useState(FIRST_ZONES);
  const [tasks, setTasks] = useState(FIRST_TASKS);
  const [openedId, setOpenedId] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const opened = taskOf(openedId);
  const isFinished = zoneHolding(zones, openedId)?.id === 'done';

  function taskOf(id: string) {
    return tasks.find((task) => task.id === id);
  }

  function open(id: string) {
    setOpenedId(id);
    setIsOpen(true);
  }

  function changeTask(changed: Task) {
    const index = tasks.findIndex((task) => task.id === changed.id);
    setTasks(tasks.with(index, changed));
  }

  function finish() {
    setZones(sentTo(zones, openedId, 'done'));
    setIsOpen(false);
  }

  function face(id: string) {
    const task = taskOf(id);
    return task && <TaskFace task={task} />;
  }

  function tools(id: string) {
    const task = taskOf(id);
    return task && <TaskTools task={task} onOpen={() => open(id)} />;
  }

  return (
    <section aria-label='Open day board' className={FRAME}>
      <h3 className='px-1 text-sm font-medium'>Pottery open day</h3>
      <KanbanBoard
        zones={zones}
        onZonesChange={setZones}
        labelOf={(id) => taskOf(id)?.title ?? ''}
        zoneLabelOf={stageLabelOf}
        face={face}
        tools={tools}
      >
        <div className={LANES}>
          {STAGES.map(({ id, title, color }) => (
            <KanbanZone
              key={id}
              id={id}
              empty='Drop a task here'
              className={LANE}
              header={
                <LaneHead
                  title={title}
                  color={color}
                  count={cardsIn(zones, id).length}
                />
              }
            />
          ))}
        </div>
      </KanbanBoard>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent>
          {opened && (
            <TaskSheet
              task={opened}
              isFinished={isFinished}
              onChange={changeTask}
              onFinish={finish}
            />
          )}
        </SheetContent>
      </Sheet>
    </section>
  );
}
