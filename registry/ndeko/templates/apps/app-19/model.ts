import type { CSSProperties, Dispatch, SetStateAction } from 'react';

export type Approval = {
  title: string;
  details: readonly string[];
  yes: string;
  refused: string;
};

export type Output = {
  name: string;
  lines: readonly string[];
};

export type Step = {
  title: string;
  lines: readonly string[];
  approval?: Approval;
  output?: Output;
};

export type Plan = {
  steps: readonly Step[];
  result: string;
};

export type RunState =
  'ready' | 'running' | 'waiting' | 'paused' | 'stopped' | 'done';

export const RUN_LABELS: Record<RunState, string> = {
  ready: 'Not started',
  running: 'Working',
  waiting: 'Needs you',
  paused: 'Paused',
  stopped: 'Stopped',
  done: 'Done',
};

export type StepState = 'ahead' | 'active' | 'waiting' | 'done' | 'skipped';

export type StepView = {
  title: string;
  state: StepState;
  lines: readonly string[];
  notes: readonly string[];
};

type RunNote = {
  step: number;
  text: string;
};

export type Run = {
  id: number;
  title: string;
  plan: Plan;
  state: RunState;
  step: number;
  line: number;
  isAllowed: boolean;
  skipped: readonly number[];
  notes: readonly RunNote[];
};

export type Pane = 'Tasks' | 'Run' | 'Files';

export const PANES: readonly Pane[] = ['Tasks', 'Run', 'Files'];

export type Desk = {
  runs: readonly Run[];
  selected: number;
  pane: Pane;
  openFile: string | null;
  request: string;
  note: string;
  spoken: string;
};

export type DeskProps = {
  desk: Desk;
  setDesk: Dispatch<SetStateAction<Desk>>;
};

export function runOf(id: number, title: string, plan: Plan): Run {
  return {
    id,
    title,
    plan,
    state: 'ready',
    step: 0,
    line: 0,
    isAllowed: false,
    skipped: [],
    notes: [],
  };
}

export function deskOf(runs: readonly Run[]): Desk {
  return {
    runs,
    selected: 1,
    pane: 'Run',
    openFile: null,
    request: '',
    note: '',
    spoken: '',
  };
}

export function progressTextOf(run: Run) {
  return `${run.step} of ${run.plan.steps.length} steps`;
}

export function shareStyleOf(run: Run): CSSProperties {
  const share = run.step / run.plan.steps.length;
  return { transform: `scaleX(${share.toFixed(3)})` };
}

export function approvalOf(run: Run) {
  if (run.state !== 'waiting') {
    return undefined;
  }
  return run.plan.steps[run.step]?.approval;
}

export function resultOf(run: Run) {
  if (run.state !== 'done') {
    return null;
  }
  const [firstSkipped] = run.skipped;
  const refused = run.plan.steps[firstSkipped]?.approval?.refused;
  return refused ?? run.plan.result;
}

export function outputsOf(run: Run) {
  const finished = run.plan.steps.slice(0, run.step);
  return finished.flatMap((step) => step.output ?? []);
}

function stepStateOf(run: Run, index: number): StepState {
  if (run.skipped.includes(index)) {
    return 'skipped';
  }
  if (index < run.step) {
    return 'done';
  }
  if (index > run.step) {
    return 'ahead';
  }
  if (run.state === 'waiting') {
    return 'waiting';
  }
  if (run.state === 'ready') {
    return 'ahead';
  }
  return 'active';
}

function shownLinesOf(run: Run, step: Step, state: StepState) {
  if (state === 'done') {
    return step.lines;
  }
  if (state === 'active') {
    return step.lines.slice(0, run.line);
  }
  return [];
}

export function stepViewsOf(run: Run): StepView[] {
  return run.plan.steps.map((step, index) => {
    const state = stepStateOf(run, index);
    const own = run.notes.filter((note) => note.step === index);
    return {
      title: step.title,
      state,
      lines: shownLinesOf(run, step, state),
      notes: own.map((note) => note.text),
    };
  });
}

function stateAfter(run: Run, step: number): RunState {
  if (step === run.plan.steps.length) {
    return 'done';
  }
  return 'running';
}

function advanced(run: Run): Run {
  const step = run.step + 1;
  return {
    ...run,
    step,
    line: 0,
    isAllowed: false,
    state: stateAfter(run, step),
  };
}

function ticked(run: Run): Run {
  if (run.state !== 'running') {
    return run;
  }
  const step = run.plan.steps[run.step];
  const mustAsk = step.approval !== undefined && !run.isAllowed;
  if (mustAsk) {
    return { ...run, state: 'waiting' };
  }
  if (run.line < step.lines.length) {
    return { ...run, line: run.line + 1 };
  }
  return advanced(run);
}

function refused(run: Run): Run {
  const skipped = [...run.skipped, run.step];
  return advanced({ ...run, skipped });
}

export function currentOf(desk: Desk) {
  const found = desk.runs.find((run) => run.id === desk.selected);
  return found ?? desk.runs[0];
}

function withCurrent(desk: Desk, change: (run: Run) => Run): Desk {
  const runs = desk.runs.map((run) => {
    if (run.id === desk.selected) {
      return change(run);
    }
    return run;
  });
  return { ...desk, runs };
}

export function withSelected(desk: Desk, id: number): Desk {
  return { ...desk, selected: id, pane: 'Run', openFile: null, note: '' };
}

function movedBy(desk: Desk, step: number): Desk {
  const place = desk.runs.findIndex((run) => run.id === desk.selected);
  const after = Math.max(0, place + step);
  const next = Math.min(after, desk.runs.length - 1);
  return withSelected(desk, desk.runs[next].id);
}

export function isWorking(desk: Desk) {
  return desk.runs.some((run) => run.state === 'running');
}

export function waitingTextOf(desk: Desk) {
  const waiting = desk.runs.filter((run) => run.state === 'waiting');
  const count = waiting.length;
  if (count === 0) {
    return 'Nothing needs you';
  }
  if (count === 1) {
    return '1 task needs you';
  }
  return `${count} tasks need you`;
}

export function withTick(desk: Desk): Desk {
  const runs = desk.runs.map(ticked);
  const changed = runs.filter(
    (run, index) => run.state !== desk.runs[index].state
  );
  const news = changed.at(-1);
  if (!news) {
    return { ...desk, runs };
  }
  return { ...desk, runs, spoken: `${news.title}: ${RUN_LABELS[news.state]}` };
}

export function withAllowed(desk: Desk): Desk {
  if (!approvalOf(currentOf(desk))) {
    return desk;
  }
  const allowed = withCurrent(desk, (run) => ({
    ...run,
    isAllowed: true,
    state: 'running',
  }));
  return { ...allowed, spoken: 'Allowed, the run goes on' };
}

export function withRefused(desk: Desk): Desk {
  if (!approvalOf(currentOf(desk))) {
    return desk;
  }
  const skipped = withCurrent(desk, refused);
  return { ...skipped, spoken: 'Step skipped, the run goes on' };
}

function withState(desk: Desk, state: RunState): Desk {
  const changed = withCurrent(desk, (run) => ({ ...run, state }));
  return { ...changed, spoken: RUN_LABELS[state] };
}

export function withPauseToggled(desk: Desk): Desk {
  switch (currentOf(desk).state) {
    case 'running':
      return withState(desk, 'paused');
    case 'paused':
    case 'ready':
      return withState(desk, 'running');
    default:
      return desk;
  }
}

export function withStopped(desk: Desk): Desk {
  const stopped = withState(desk, 'stopped');
  return { ...stopped, spoken: 'Run stopped, its files stay' };
}

export function withRestart(desk: Desk): Desk {
  const restarted = withCurrent(desk, (run) => ({
    ...runOf(run.id, run.title, run.plan),
    state: 'running',
  }));
  return { ...restarted, openFile: null, spoken: 'Run started again' };
}

export function withRequest(desk: Desk, plan: Plan): Desk {
  const title = desk.request.trim();
  if (title === '') {
    return desk;
  }
  const ids = desk.runs.map((run) => run.id);
  const id = Math.max(0, ...ids) + 1;
  const run: Run = { ...runOf(id, title, plan), state: 'running' };
  const added = { ...desk, runs: [run, ...desk.runs], request: '' };
  return withSelected(added, id);
}

export function canNote(run: Run) {
  return run.state !== 'done' && run.state !== 'stopped';
}

export function withNoteSent(desk: Desk): Desk {
  const text = desk.note.trim();
  const isRefused = text === '' || !canNote(currentOf(desk));
  if (isRefused) {
    return desk;
  }
  const noted = withCurrent(desk, (run) => ({
    ...run,
    notes: [...run.notes, { step: run.step, text }],
  }));
  return { ...noted, note: '', spoken: 'Instruction added to this step' };
}

export function withKey(desk: Desk, key: string): Desk {
  switch (key.toLowerCase()) {
    case 'j':
      return movedBy(desk, 1);
    case 'k':
      return movedBy(desk, -1);
    case 'p':
      return withPauseToggled(desk);
    case 'a':
      return withAllowed(desk);
    case 's':
      return withRefused(desk);
    default:
      return desk;
  }
}
