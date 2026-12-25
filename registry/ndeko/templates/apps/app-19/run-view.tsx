'use client';

import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  SendIcon,
  StopIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';
import { Button } from '@/registry/ndeko/ui/button';
import { Input } from '@/registry/ndeko/ui/input';

import { ApprovalCard } from './approval-card';
import { StepMark } from './marks';
import {
  approvalOf,
  canNote,
  currentOf,
  progressTextOf,
  resultOf,
  RUN_LABELS,
  stepViewsOf,
  withAllowed,
  withNoteSent,
  withPauseToggled,
  withRefused,
  withRestart,
  withStopped,
  type DeskProps,
  type RunState,
  type StepState,
  type StepView,
} from './model';

const STEP =
  'before:bg-foreground/10 relative flex gap-3 pb-5 before:absolute before:top-6 before:bottom-0 before:left-3 before:w-px before:-translate-x-1/2 last:pb-0 last:before:hidden';

const LINE =
  'text-muted-foreground text-[13px] transition-[opacity,translate] duration-200 starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none';

function titleLookOf(state: StepState) {
  switch (state) {
    case 'ahead':
      return 'text-muted-foreground';
    case 'skipped':
      return 'text-muted-foreground line-through';
    default:
      return '';
  }
}

type StepRowProps = {
  view: StepView;
  isMoving: boolean;
};

function StepRow({ view, isMoving }: StepRowProps) {
  const { title, state, lines, notes } = view;
  const isSkipped = state === 'skipped';

  return (
    <li className={STEP}>
      <StepMark state={state} isMoving={isMoving} />
      <div className='min-w-0 flex-1 pt-0.5'>
        <p className={cn('text-[13px] font-medium', titleLookOf(state))}>
          {title}
        </p>
        {lines.map((line) => (
          <p key={line} className={LINE}>
            {line}
          </p>
        ))}
        {isSkipped && (
          <p className='text-muted-foreground text-[13px]'>
            Skipped, you said no
          </p>
        )}
        {notes.map((note, place) => (
          <p
            key={place}
            className='bg-foreground/[0.04] mt-2 w-fit max-w-full rounded-lg px-3 py-1.5 text-[13px] wrap-anywhere'
          >
            {note}
          </p>
        ))}
      </div>
    </li>
  );
}

type RunToolsProps = Pick<DeskProps, 'setDesk'> & {
  state: RunState;
};

function RunTools({ state, setDesk }: RunToolsProps) {
  const isReady = state === 'ready';
  const isRunning = state === 'running';
  const isPaused = state === 'paused';
  const isLive = isRunning || isPaused;
  const isOver = state === 'done' || state === 'stopped';

  return (
    <div className='flex shrink-0 items-center gap-1'>
      {isReady && (
        <Button size='sm' onClick={() => setDesk(withPauseToggled)}>
          <PlayIcon />
          Start
        </Button>
      )}
      {isLive && (
        <>
          <Button
            variant='outline'
            size='sm'
            aria-keyshortcuts='P'
            onClick={() => setDesk(withPauseToggled)}
          >
            {isRunning && (
              <>
                <PauseIcon />
                Pause
              </>
            )}
            {isPaused && (
              <>
                <PlayIcon />
                Resume
              </>
            )}
          </Button>
          <Button
            variant='ghost'
            size='sm'
            className='text-destructive-ink'
            onClick={() => setDesk(withStopped)}
          >
            <StopIcon />
            Stop
          </Button>
        </>
      )}
      {isOver && (
        <Button
          variant='outline'
          size='sm'
          onClick={() => setDesk(withRestart)}
        >
          <RotateCcwIcon />
          Run again
        </Button>
      )}
    </div>
  );
}

function keepKeys(event: React.KeyboardEvent) {
  event.stopPropagation();
}

function NoteForm({ desk, setDesk }: DeskProps) {
  const { note } = desk;
  const isClosed = !canNote(currentOf(desk));
  const cannotSend = isClosed || note.trim() === '';

  function send(event: React.FormEvent) {
    event.preventDefault();
    setDesk(withNoteSent);
  }

  function changeNote(next: string) {
    setDesk((current) => ({ ...current, note: next }));
  }

  return (
    <form
      onSubmit={send}
      onKeyDown={keepKeys}
      className='flex shrink-0 gap-1.5 px-4 pt-2 pb-4 @3xl:px-6'
    >
      <Input
        aria-label='Add an instruction'
        placeholder='Add an instruction to this run'
        autoComplete='off'
        disabled={isClosed}
        value={note}
        onValueChange={changeNote}
      />
      <Button
        type='submit'
        variant='outline'
        size='icon'
        disabled={cannotSend}
        aria-label='Send the instruction'
      >
        <SendIcon />
      </Button>
    </form>
  );
}

export function RunView({ desk, setDesk }: DeskProps) {
  const run = currentOf(desk);
  const approval = approvalOf(run);
  const result = resultOf(run);
  const isMoving = run.state === 'running';

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <header className='flex shrink-0 items-start gap-3 px-4 pt-4 pb-3 @3xl:px-6 @3xl:pt-5'>
        <div className='min-w-0 flex-1'>
          <h2 className='text-base font-semibold'>{run.title}</h2>
          <p className='text-muted-foreground text-xs tabular-nums'>
            {RUN_LABELS[run.state]}, {progressTextOf(run)}
          </p>
        </div>
        <RunTools state={run.state} setDesk={setDesk} />
      </header>
      <div className='flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-2 @3xl:px-6'>
        {result && (
          <section
            aria-label='Result'
            className='bg-success/10 rounded-xl p-4 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0'
          >
            <h3 className='text-sm font-medium'>Result</h3>
            <p className='mt-1 max-w-prose text-[13px]'>{result}</p>
          </section>
        )}
        <ol aria-label='Steps'>
          {stepViewsOf(run).map((view, index) => (
            <StepRow
              key={`${run.id}-${index}`}
              view={view}
              isMoving={isMoving}
            />
          ))}
        </ol>
        {approval && (
          <ApprovalCard
            approval={approval}
            onAllow={() => setDesk(withAllowed)}
            onRefuse={() => setDesk(withRefused)}
          />
        )}
      </div>
      <NoteForm desk={desk} setDesk={setDesk} />
    </div>
  );
}
