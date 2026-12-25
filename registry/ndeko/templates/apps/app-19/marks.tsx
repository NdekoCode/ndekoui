import {
  BanIcon,
  CheckIcon,
  CircleDashedIcon,
  HandIcon,
  LoaderCircleIcon,
  PauseIcon,
} from '@/registry/ndeko/lib/icons';
import { cn } from '@/registry/ndeko/lib/utils';

import type { RunState, StepState } from './model';

const MARK =
  'relative z-1 flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200 [&_svg]:size-3.5';

const LOOKS: Record<StepState, string> = {
  ahead: 'bg-foreground/5 text-muted-foreground',
  skipped: 'bg-foreground/5 text-muted-foreground',
  active: 'bg-primary/10 text-primary-ink',
  waiting: 'bg-warning/10 text-warning-foreground',
  done: 'bg-success/10 text-success-foreground',
};

const STEP_STATES: Record<RunState, StepState> = {
  ready: 'ahead',
  paused: 'ahead',
  running: 'active',
  waiting: 'waiting',
  stopped: 'skipped',
  done: 'done',
};

function activeGlyphOf(isMoving: boolean) {
  if (isMoving) {
    return (
      <LoaderCircleIcon className='animate-spin motion-reduce:animate-none' />
    );
  }
  return <PauseIcon />;
}

function glyphOf(state: StepState, isMoving: boolean) {
  switch (state) {
    case 'ahead':
      return <CircleDashedIcon />;
    case 'active':
      return activeGlyphOf(isMoving);
    case 'waiting':
      return <HandIcon />;
    case 'done':
      return <CheckIcon />;
    case 'skipped':
      return <BanIcon />;
  }
}

type StepMarkProps = {
  state: StepState;
  isMoving: boolean;
};

export function StepMark({ state, isMoving }: StepMarkProps) {
  return (
    <span aria-hidden='true' className={cn(MARK, LOOKS[state])}>
      {glyphOf(state, isMoving)}
    </span>
  );
}

type RunMarkProps = {
  state: RunState;
};

export function RunMark({ state }: RunMarkProps) {
  return <StepMark state={STEP_STATES[state]} isMoving />;
}
